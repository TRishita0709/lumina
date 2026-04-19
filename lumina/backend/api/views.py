from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import (
    Topic, PDFDocument, Summary, Flashcard,
    QuizQuestion, FlowchartStep, RoadmapStep, Activity
)
from .serializers import (
    SignupSerializer, UserSerializer, TopicSerializer, TopicListSerializer,
    PDFDocumentSerializer, ActivitySerializer,
    SummarySerializer, FlashcardSerializer, QuizQuestionSerializer,
    FlowchartStepSerializer, RoadmapStepSerializer
)
from . import groq_service
from .pdf_service import extract_text_from_pdf


def _log_activity(user, activity_type, reference_id=None, description=''):
    Activity.objects.create(
        user=user,
        activity_type=activity_type,
        reference_id=reference_id,
        description=description,
    )


# ─── Auth ─────────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([AllowAny])
def signup(request):
    serializer = SignupSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    username = request.data.get('username', '').strip()
    password = request.data.get('password', '')
    if not username or not password:
        return Response({'error': 'Username and password are required.'}, status=400)
    from django.contrib.auth import authenticate
    user = authenticate(username=username, password=password)
    if not user:
        return Response({'error': 'Invalid credentials.'}, status=401)
    refresh = RefreshToken.for_user(user)
    return Response({
        'user': UserSerializer(user).data,
        'access': str(refresh.access_token),
        'refresh': str(refresh),
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout(request):
    try:
        refresh_token = request.data.get('refresh')
        if refresh_token:
            token = RefreshToken(refresh_token)
            token.blacklist()
    except Exception:
        pass
    return Response({'message': 'Logged out successfully.'})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
    return Response(UserSerializer(request.user).data)


# ─── Topics ───────────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_topic(request):
    title = request.data.get('title', '').strip()
    if not title:
        return Response({'error': 'Topic title is required.'}, status=400)

    try:
        content = groq_service.generate_topic_content(title)
        topic = Topic.objects.create(
            title=title,
            content=content,
            created_by=request.user,
        )
        # Auto-generate summary for the topic
        summary_text = groq_service.generate_summary(content)
        Summary.objects.create(content=summary_text, topic=topic)

        _log_activity(request.user, 'topic_search', topic.id, f'Searched: {title}')
        return Response(TopicSerializer(topic).data, status=201)
    except Exception as e:
        return Response({'error': str(e)}, status=500)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_topic(request, topic_id):
    try:
        topic = Topic.objects.get(id=topic_id, created_by=request.user)
        return Response(TopicSerializer(topic).data)
    except Topic.DoesNotExist:
        return Response({'error': 'Topic not found.'}, status=404)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def list_topics(request):
    topics = Topic.objects.filter(created_by=request.user)
    return Response(TopicListSerializer(topics, many=True).data)


# ─── PDF Upload ───────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def upload_pdf(request):
    if 'file' not in request.FILES:
        return Response({'error': 'No file uploaded.'}, status=400)

    uploaded_file = request.FILES['file']
    if not uploaded_file.name.lower().endswith('.pdf'):
        return Response({'error': 'Only PDF files are allowed.'}, status=400)

    try:
        extracted_text = extract_text_from_pdf(uploaded_file)
        uploaded_file.seek(0)
        doc = PDFDocument.objects.create(
            file=uploaded_file,
            filename=uploaded_file.name,
            extracted_text=extracted_text,
            uploaded_by=request.user,
        )
        # Auto-generate summary
        summary_text = groq_service.generate_summary(extracted_text)
        Summary.objects.create(content=summary_text, pdf_document=doc)

        _log_activity(request.user, 'pdf_upload', doc.id, f'Uploaded: {doc.filename}')
        return Response(PDFDocumentSerializer(doc).data, status=201)
    except ValueError as e:
        return Response({'error': str(e)}, status=400)
    except Exception as e:
        return Response({'error': str(e)}, status=500)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_pdf(request, pdf_id):
    try:
        doc = PDFDocument.objects.get(id=pdf_id, uploaded_by=request.user)
        return Response(PDFDocumentSerializer(doc).data)
    except PDFDocument.DoesNotExist:
        return Response({'error': 'PDF not found.'}, status=404)


# ─── AI Generation Helpers ────────────────────────────────────────────────────

def _get_source_text(request):
    """Resolve topic_id or pdf_id from request and return (text, topic, pdf_doc)."""
    topic_id = request.data.get('topic_id')
    pdf_id = request.data.get('pdf_id')
    topic = pdf_doc = None

    if topic_id:
        try:
            topic = Topic.objects.get(id=topic_id, created_by=request.user)
            text = topic.content or topic.title
        except Topic.DoesNotExist:
            raise ValueError('Topic not found.')
    elif pdf_id:
        try:
            pdf_doc = PDFDocument.objects.get(id=pdf_id, uploaded_by=request.user)
            text = pdf_doc.extracted_text
        except PDFDocument.DoesNotExist:
            raise ValueError('PDF not found.')
    else:
        # Direct text provided
        text = request.data.get('text', '').strip()
        if not text:
            raise ValueError('Provide topic_id, pdf_id, or text.')
    return text, topic, pdf_doc


# ─── Generate Summary ─────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generate_summary(request):
    try:
        text, topic, pdf_doc = _get_source_text(request)
        content = groq_service.generate_summary(text)
        summary_data = {'content': content}
        if topic:
            Summary.objects.update_or_create(topic=topic, defaults={'content': content})
        elif pdf_doc:
            Summary.objects.update_or_create(pdf_document=pdf_doc, defaults={'content': content})
        return Response({'summary': content})
    except ValueError as e:
        return Response({'error': str(e)}, status=400)
    except Exception as e:
        return Response({'error': str(e)}, status=500)


# ─── Generate Flashcards ──────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generate_flashcards(request):
    try:
        text, topic, pdf_doc = _get_source_text(request)
        cards_data = groq_service.generate_flashcards(text)

        saved = []
        for card in cards_data:
            obj = Flashcard.objects.create(
                question=card.get('question', ''),
                answer=card.get('answer', ''),
                topic=topic,
                pdf_document=pdf_doc,
            )
            saved.append(FlashcardSerializer(obj).data)

        if topic:
            _log_activity(request.user, 'flashcard_viewed', topic.id, f'Generated flashcards for: {topic.title}')
        return Response({'flashcards': saved})
    except ValueError as e:
        return Response({'error': str(e)}, status=400)
    except Exception as e:
        return Response({'error': str(e)}, status=500)


# ─── Generate Quiz ────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generate_quiz(request):
    try:
        text, topic, pdf_doc = _get_source_text(request)
        quiz_data = groq_service.generate_quiz(text)
        questions = quiz_data.get('questions', quiz_data if isinstance(quiz_data, list) else [])

        saved = []
        for q in questions:
            obj = QuizQuestion.objects.create(
                question=q.get('question', ''),
                options=q.get('options', []),
                correct_answer=q.get('correct_answer', ''),
                explanation=q.get('explanation', ''),
                topic=topic,
                pdf_document=pdf_doc,
            )
            saved.append(QuizQuestionSerializer(obj).data)

        if topic:
            _log_activity(request.user, 'quiz_taken', topic.id, f'Quiz for: {topic.title}')
        return Response({'questions': saved})
    except ValueError as e:
        return Response({'error': str(e)}, status=400)
    except Exception as e:
        return Response({'error': str(e)}, status=500)


# ─── Generate Flowchart ───────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generate_flowchart(request):
    try:
        text, topic, pdf_doc = _get_source_text(request)
        steps_data = groq_service.generate_flowchart(text)

        saved = []
        for i, step in enumerate(steps_data):
            obj = FlowchartStep.objects.create(
                order=i,
                step=step.get('step', ''),
                description=step.get('description', ''),
                topic=topic,
                pdf_document=pdf_doc,
            )
            saved.append(FlowchartStepSerializer(obj).data)

        if topic:
            _log_activity(request.user, 'flowchart_viewed', topic.id, f'Flowchart for: {topic.title}')
        return Response({'steps': saved})
    except ValueError as e:
        return Response({'error': str(e)}, status=400)
    except Exception as e:
        return Response({'error': str(e)}, status=500)


# ─── Generate Roadmap ─────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def generate_roadmap(request):
    try:
        text, topic, pdf_doc = _get_source_text(request)
        steps_data = groq_service.generate_roadmap(text)

        saved = []
        for i, step in enumerate(steps_data):
            obj = RoadmapStep.objects.create(
                order=i,
                title=step.get('title', ''),
                description=step.get('description', ''),
                difficulty=step.get('difficulty', ''),
                time_estimate=step.get('time', ''),
                topic=topic,
                pdf_document=pdf_doc,
            )
            saved.append(RoadmapStepSerializer(obj).data)

        if topic:
            _log_activity(request.user, 'roadmap_viewed', topic.id, f'Roadmap for: {topic.title}')
        return Response({'steps': saved})
    except ValueError as e:
        return Response({'error': str(e)}, status=400)
    except Exception as e:
        return Response({'error': str(e)}, status=500)


# ─── Dashboard ────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def dashboard(request):
    user = request.user
    topics = Topic.objects.filter(created_by=user)
    pdfs = PDFDocument.objects.filter(uploaded_by=user)
    flashcards = Flashcard.objects.filter(topic__created_by=user) | Flashcard.objects.filter(pdf_document__uploaded_by=user)
    quizzes = QuizQuestion.objects.filter(topic__created_by=user) | QuizQuestion.objects.filter(pdf_document__uploaded_by=user)
    activities = Activity.objects.filter(user=user)[:10]

    recent_topics = TopicListSerializer(topics[:5], many=True).data
    recent_pdfs = [{'id': p.id, 'filename': p.filename, 'created_at': p.created_at} for p in pdfs[:5]]

    return Response({
        'stats': {
            'topics_count': topics.count(),
            'pdfs_count': pdfs.count(),
            'flashcards_count': flashcards.count(),
            'quizzes_count': quizzes.count(),
        },
        'recent_topics': recent_topics,
        'recent_pdfs': recent_pdfs,
        'recent_activity': ActivitySerializer(activities, many=True).data,
    })
