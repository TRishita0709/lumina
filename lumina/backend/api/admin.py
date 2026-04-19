from django.contrib import admin
from .models import (
    Topic, PDFDocument, Summary, Flashcard,
    QuizQuestion, FlowchartStep, RoadmapStep, Activity
)


@admin.register(Topic)
class TopicAdmin(admin.ModelAdmin):
    list_display = ['title', 'created_by', 'created_at']
    search_fields = ['title', 'created_by__username']
    list_filter = ['created_at']


@admin.register(PDFDocument)
class PDFDocumentAdmin(admin.ModelAdmin):
    list_display = ['filename', 'uploaded_by', 'created_at']
    search_fields = ['filename', 'uploaded_by__username']


@admin.register(Summary)
class SummaryAdmin(admin.ModelAdmin):
    list_display = ['id', 'topic', 'pdf_document', 'created_at']


@admin.register(Flashcard)
class FlashcardAdmin(admin.ModelAdmin):
    list_display = ['question', 'topic', 'pdf_document', 'created_at']
    search_fields = ['question']


@admin.register(QuizQuestion)
class QuizQuestionAdmin(admin.ModelAdmin):
    list_display = ['question', 'correct_answer', 'topic', 'created_at']


@admin.register(FlowchartStep)
class FlowchartStepAdmin(admin.ModelAdmin):
    list_display = ['order', 'step', 'topic', 'pdf_document']
    ordering = ['order']


@admin.register(RoadmapStep)
class RoadmapStepAdmin(admin.ModelAdmin):
    list_display = ['order', 'title', 'difficulty', 'time_estimate', 'topic']
    ordering = ['order']


@admin.register(Activity)
class ActivityAdmin(admin.ModelAdmin):
    list_display = ['user', 'activity_type', 'description', 'timestamp']
    list_filter = ['activity_type']
    search_fields = ['user__username', 'description']
