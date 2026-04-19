from django.db import models
from django.contrib.auth.models import User


class Topic(models.Model):
    title = models.CharField(max_length=500)
    content = models.TextField(blank=True)
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='topics')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class PDFDocument(models.Model):
    file = models.FileField(upload_to='pdfs/')
    extracted_text = models.TextField(blank=True)
    uploaded_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='pdfs')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"PDF by {self.uploaded_by.username} at {self.created_at}"


class Summary(models.Model):
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, null=True, blank=True, related_name='summaries')
    pdf = models.ForeignKey(PDFDocument, on_delete=models.CASCADE, null=True, blank=True, related_name='summaries')
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)


class Flashcard(models.Model):
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, null=True, blank=True, related_name='flashcards')
    pdf = models.ForeignKey(PDFDocument, on_delete=models.CASCADE, null=True, blank=True, related_name='flashcards')
    question = models.TextField()
    answer = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)


class Quiz(models.Model):
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, null=True, blank=True, related_name='quizzes')
    pdf = models.ForeignKey(PDFDocument, on_delete=models.CASCADE, null=True, blank=True, related_name='quizzes')
    question = models.TextField()
    options = models.JSONField(default=list)
    correct_answer = models.CharField(max_length=500)
    explanation = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


class FlowchartStep(models.Model):
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, null=True, blank=True, related_name='flowchart_steps')
    pdf = models.ForeignKey(PDFDocument, on_delete=models.CASCADE, null=True, blank=True, related_name='flowchart_steps')
    step = models.CharField(max_length=500)
    description = models.TextField()
    order = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order']


class RoadmapStep(models.Model):
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, null=True, blank=True, related_name='roadmap_steps')
    pdf = models.ForeignKey(PDFDocument, on_delete=models.CASCADE, null=True, blank=True, related_name='roadmap_steps')
    title = models.CharField(max_length=500)
    description = models.TextField()
    difficulty = models.CharField(max_length=50, blank=True)
    time = models.CharField(max_length=100, blank=True)
    order = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order']


class Activity(models.Model):
    ACTIVITY_TYPES = [
        ('search', 'Topic Search'),
        ('pdf_upload', 'PDF Upload'),
        ('quiz', 'Quiz Taken'),
        ('flashcard', 'Flashcard Viewed'),
        ('roadmap', 'Roadmap Generated'),
        ('flowchart', 'Flowchart Generated'),
    ]
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='activities')
    type = models.CharField(max_length=50, choices=ACTIVITY_TYPES)
    reference_id = models.IntegerField(null=True, blank=True)
    description = models.CharField(max_length=500, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']
