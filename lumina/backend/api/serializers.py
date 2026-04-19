from django.contrib.auth.models import User
from rest_framework import serializers
from .models import (
    Topic, PDFDocument, Summary, Flashcard,
    QuizQuestion, FlowchartStep, RoadmapStep, Activity
)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'date_joined']


class SignupSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password2', 'first_name', 'last_name']

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({'password': 'Passwords do not match.'})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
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


class QuizQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = QuizQuestion
        fields = ['id', 'question', 'options', 'correct_answer', 'explanation', 'created_at']


class FlowchartStepSerializer(serializers.ModelSerializer):
    class Meta:
        model = FlowchartStep
        fields = ['id', 'order', 'step', 'description', 'created_at']


class RoadmapStepSerializer(serializers.ModelSerializer):
    class Meta:
        model = RoadmapStep
        fields = ['id', 'order', 'title', 'description', 'difficulty', 'time_estimate', 'created_at']


class TopicSerializer(serializers.ModelSerializer):
    summary = SummarySerializer(read_only=True)
    flashcards = FlashcardSerializer(many=True, read_only=True)
    quiz_questions = QuizQuestionSerializer(many=True, read_only=True)
    flowchart_steps = FlowchartStepSerializer(many=True, read_only=True)
    roadmap_steps = RoadmapStepSerializer(many=True, read_only=True)
    created_by = UserSerializer(read_only=True)

    class Meta:
        model = Topic
        fields = [
            'id', 'title', 'content', 'created_by', 'created_at',
            'summary', 'flashcards', 'quiz_questions', 'flowchart_steps', 'roadmap_steps'
        ]


class TopicListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Topic
        fields = ['id', 'title', 'created_at']


class PDFDocumentSerializer(serializers.ModelSerializer):
    summary = SummarySerializer(read_only=True)
    flashcards = FlashcardSerializer(many=True, read_only=True)
    quiz_questions = QuizQuestionSerializer(many=True, read_only=True)
    flowchart_steps = FlowchartStepSerializer(many=True, read_only=True)
    roadmap_steps = RoadmapStepSerializer(many=True, read_only=True)
    uploaded_by = UserSerializer(read_only=True)

    class Meta:
        model = PDFDocument
        fields = [
            'id', 'filename', 'uploaded_by', 'created_at',
            'summary', 'flashcards', 'quiz_questions', 'flowchart_steps', 'roadmap_steps'
        ]


class ActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Activity
        fields = ['id', 'activity_type', 'reference_id', 'description', 'timestamp']
