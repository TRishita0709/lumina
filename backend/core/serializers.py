from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Topic, PDFDocument, Summary, Flashcard, Quiz, FlowchartStep, RoadmapStep, Activity


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']


class SignupSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name']

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
        )
        return user


class SummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Summary
        fields = ['id', 'content', 'created_at']


class FlashcardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Flashcard
        fields = ['id', 'question', 'answer', 'created_at']


class QuizSerializer(serializers.ModelSerializer):
    class Meta:
        model = Quiz
        fields = ['id', 'question', 'options', 'correct_answer', 'explanation', 'created_at']


class FlowchartStepSerializer(serializers.ModelSerializer):
    class Meta:
        model = FlowchartStep
        fields = ['id', 'step', 'description', 'order', 'created_at']


class RoadmapStepSerializer(serializers.ModelSerializer):
    class Meta:
        model = RoadmapStep
        fields = ['id', 'title', 'description', 'difficulty', 'time', 'order', 'created_at']


class TopicSerializer(serializers.ModelSerializer):
    summaries = SummarySerializer(many=True, read_only=True)
    flashcards = FlashcardSerializer(many=True, read_only=True)
    quizzes = QuizSerializer(many=True, read_only=True)
    flowchart_steps = FlowchartStepSerializer(many=True, read_only=True)
    roadmap_steps = RoadmapStepSerializer(many=True, read_only=True)

    class Meta:
        model = Topic
        fields = ['id', 'title', 'content', 'created_at', 'summaries', 'flashcards', 'quizzes', 'flowchart_steps', 'roadmap_steps']


class PDFDocumentSerializer(serializers.ModelSerializer):
    summaries = SummarySerializer(many=True, read_only=True)
    flashcards = FlashcardSerializer(many=True, read_only=True)
    quizzes = QuizSerializer(many=True, read_only=True)
    flowchart_steps = FlowchartStepSerializer(many=True, read_only=True)
    roadmap_steps = RoadmapStepSerializer(many=True, read_only=True)

    class Meta:
        model = PDFDocument
        fields = ['id', 'file', 'extracted_text', 'created_at', 'summaries', 'flashcards', 'quizzes', 'flowchart_steps', 'roadmap_steps']


class ActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Activity
        fields = ['id', 'type', 'reference_id', 'description', 'timestamp']
