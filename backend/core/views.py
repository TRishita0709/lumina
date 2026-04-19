from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate
from django.contrib.auth.models import User

from .models import Topic, PDFDocument, Summary, Flashcard, Quiz, FlowchartStep, RoadmapStep, Activity
from .serializers import (
    SignupSerializer, UserSerializer, TopicSerializer, PDFDocumentSerializer,
    SummarySerializer, FlashcardSerializer, QuizSerializer,
    FlowchartStepSerializer, RoadmapStepSerializer, ActivitySerializer
)
from . import ai_service


def log_activity(user, activity_type, reference_id=None, description=''):
    Activity.objects.create(
        user=user,
        type=activity_type,
        reference_id=reference_id,
        description=description
    )


# ── Auth ──────────────────────────────────────────────────────────────────────

class SignupView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = SignupSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            token, _ = Token.objects.get_or_create(user=user)
            return Response({'token': token.key, 'user': UserSerializer(user).data}, status=201)
        return Response(serializer.errors, status=400)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        user = authenticate(username=username, password=password)
        if user:
            token, _ = Token.objects.get_or_create(user=user)
            return Response({'token': token.key, 'user': UserSerializer(user).data})
        return Response({'error': 'Invalid credentials'}, status=400)


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        request.user.auth_token.delete()
        return Response({'message': 'Logged out successfully'})


# ── Topics ────────────────────────────────────────────────────────────────────

class TopicCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        title = request.data.get('title', '').strip()
        if not title:
            return Response({'error': 'Title is required'}, status=400)

        try:
            content = ai_service.generate_topic_content(title)
            topic = Topic.objects.create(title=title, content=content, created_by=request.user)
            log_activity(request.user, 'search', topic.id, f'Searched: {title}')
            return Response(TopicSerializer(topic).data, status=201)
        except Exception as e:
            return Response({'error': str(e)}, status=500)


class TopicDetailView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            topic = Topic.objects.get(pk=pk, created_by=request.user)
            return Response(TopicSerializer(topic).data)
        except Topic.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)


# ── PDF ───────────────────────────────────────────────────────────────────────

class PDFUploadView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        file = request.FILES.get('file')
        if not file:
            return Response({'error': 'No file provided'}, status=400)

        try:
            import pypdf
            import io
            reader = pypdf.PdfReader(io.BytesIO(file.read()))
            text = ' '.join(page.extract_text() or '' for page in reader.pages)

            pdf_doc = PDFDocument.objects.create(
                file=file,
                extracted_text=text,
                uploaded_by=request.user
            )
            log_activity(request.user, 'pdf_upload', pdf_doc.id, f'Uploaded PDF: {file.name}')
            return Response(PDFDocumentSerializer(pdf_doc).data, status=201)
        except Exception as e:
            return Response({'error': str(e)}, status=500)


# ── AI Generation ─────────────────────────────────────────────────────────────

def _get_source_text(request):
    """Extract content text from topic_id or pdf_id."""
    topic_id = request.data.get('topic_id')
    pdf_id = request.data.get('pdf_id')

    if topic_id:
        try:
            topic = Topic.objects.get(pk=topic_id, created_by=request.user)
            return topic.content, topic, None
        except Topic.DoesNotExist:
            return None, None, None
    elif pdf_id:
        try:
            pdf = PDFDocument.objects.get(pk=pdf_id, uploaded_by=request.user)
            return pdf.extracted_text, None, pdf
        except PDFDocument.DoesNotExist:
            return None, None, None
    return None, None, None


class GenerateSummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        text, topic, pdf = _get_source_text(request)
        if text is None:
            return Response({'error': 'Valid topic_id or pdf_id required'}, status=400)

        try:
            bullets = ai_service.generate_summary(text)
            summary = Summary.objects.create(
                topic=topic, pdf=pdf,
                content='\n'.join(bullets) if isinstance(bullets, list) else bullets
            )
            return Response({'id': summary.id, 'bullets': bullets})
        except Exception as e:
            return Response({'error': str(e)}, status=500)


class GenerateFlashcardsView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        text, topic, pdf = _get_source_text(request)
        if text is None:
            return Response({'error': 'Valid topic_id or pdf_id required'}, status=400)

        try:
            cards = ai_service.generate_flashcards(text)
            created = []
            for card in cards:
                fc = Flashcard.objects.create(
                    topic=topic, pdf=pdf,
                    question=card.get('question', ''),
                    answer=card.get('answer', '')
                )
                created.append(FlashcardSerializer(fc).data)
            log_activity(request.user, 'flashcard', topic.id if topic else pdf.id, 'Generated flashcards')
            return Response(created)
        except Exception as e:
            return Response({'error': str(e)}, status=500)


class GenerateQuizView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        text, topic, pdf = _get_source_text(request)
        if text is None:
            return Response({'error': 'Valid topic_id or pdf_id required'}, status=400)

        try:
            questions = ai_service.generate_quiz(text)
            created = []
            for q in questions:
                quiz = Quiz.objects.create(
                    topic=topic, pdf=pdf,
                    question=q.get('question', ''),
                    options=q.get('options', []),
                    correct_answer=q.get('correct_answer', ''),
                    explanation=q.get('explanation', '')
                )
                created.append(QuizSerializer(quiz).data)
            log_activity(request.user, 'quiz', topic.id if topic else pdf.id, 'Generated quiz')
            return Response({'questions': created})
        except Exception as e:
            return Response({'error': str(e)}, status=500)


class GenerateFlowchartView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        text, topic, pdf = _get_source_text(request)
        if text is None:
            return Response({'error': 'Valid topic_id or pdf_id required'}, status=400)

        try:
            steps = ai_service.generate_flowchart(text)
            created = []
            for i, s in enumerate(steps):
                step = FlowchartStep.objects.create(
                    topic=topic, pdf=pdf,
                    step=s.get('step', ''),
                    description=s.get('description', ''),
                    order=i
                )
                created.append(FlowchartStepSerializer(step).data)
            log_activity(request.user, 'flowchart', topic.id if topic else pdf.id, 'Generated flowchart')
            return Response(created)
        except Exception as e:
            return Response({'error': str(e)}, status=500)


class GenerateRoadmapView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        text, topic, pdf = _get_source_text(request)
        if text is None:
            return Response({'error': 'Valid topic_id or pdf_id required'}, status=400)

        try:
            steps = ai_service.generate_roadmap(text)
            created = []
            for i, s in enumerate(steps):
                step = RoadmapStep.objects.create(
                    topic=topic, pdf=pdf,
                    title=s.get('title', ''),
                    description=s.get('description', ''),
                    difficulty=s.get('difficulty', ''),
                    time=s.get('time', ''),
                    order=i
                )
                created.append(RoadmapStepSerializer(step).data)
            log_activity(request.user, 'roadmap', topic.id if topic else pdf.id, 'Generated roadmap')
            return Response(created)
        except Exception as e:
            return Response({'error': str(e)}, status=500)


# ── Dashboard ─────────────────────────────────────────────────────────────────

class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        topics = Topic.objects.filter(created_by=user).order_by('-created_at')
        pdfs = PDFDocument.objects.filter(uploaded_by=user).order_by('-created_at')
        flashcard_count = Flashcard.objects.filter(topic__created_by=user).count()
        quiz_count = Quiz.objects.filter(topic__created_by=user).count()
        activities = Activity.objects.filter(user=user)[:20]

        return Response({
            'stats': {
                'topics_searched': topics.count(),
                'pdfs_uploaded': pdfs.count(),
                'flashcards_created': flashcard_count,
                'quizzes_taken': quiz_count,
            },
            'recent_topics': TopicSerializer(topics[:5], many=True).data,
            'recent_pdfs': PDFDocumentSerializer(pdfs[:5], many=True).data,
            'recent_activity': ActivitySerializer(activities, many=True).data,
        })
