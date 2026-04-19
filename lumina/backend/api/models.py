from django.db import models
from django.contrib.auth.models import User


class Topic(models.Model):
    title = models.CharField(max_length=500)
    content = models.TextField(blank=True)
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='topics')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.title


class PDFDocument(models.Model):
    file = models.FileField(upload_to='pdfs/')
    filename = models.CharField(max_length=255, blank=True)
    extracted_text = models.TextField(blank=True)
    uploaded_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='pdfs')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.filename or f'PDF {self.id}'


class Summary(models.Model):
    content = models.TextField()
    topic = models.OneToOneField(Topic, on_delete=models.CASCADE, null=True, blank=True, related_name='summary')
    pdf_document = models.OneToOneField(PDFDocument, on_delete=models.CASCADE, null=True, blank=True, related_name='summary')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Summary for {self.topic or self.pdf_document}'


class Flashcard(models.Model):
    question = models.TextField()
    answer = models.TextField()
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, null=True, blank=True, related_name='flashcards')
    pdf_document = models.ForeignKey(PDFDocument, on_delete=models.CASCADE, null=True, blank=True, related_name='flashcards')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Flashcard: {self.question[:50]}'


class QuizQuestion(models.Model):
    question = models.TextField()
    options = models.JSONField(default=list)
    correct_answer = models.CharField(max_length=500)
    explanation = models.TextField(blank=True)
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, null=True, blank=True, related_name='quiz_questions')
    pdf_document = models.ForeignKey(PDFDocument, on_delete=models.CASCADE, null=True, blank=True, related_name='quiz_questions')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Question: {self.question[:50]}'


class FlowchartStep(models.Model):
    order = models.PositiveIntegerField(default=0)
    step = models.CharField(max_length=500)
    description = models.TextField()
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, null=True, blank=True, related_name='flowchart_steps')
    pdf_document = models.ForeignKey(PDFDocument, on_delete=models.CASCADE, null=True, blank=True, related_name='flowchart_steps')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f'Step {self.order}: {self.step}'


class RoadmapStep(models.Model):
    order = models.PositiveIntegerField(default=0)
    title = models.CharField(max_length=500)
    description = models.TextField()
    difficulty = models.CharField(max_length=100, blank=True)
    time_estimate = models.CharField(max_length=100, blank=True)
    topic = models.ForeignKey(Topic, on_delete=models.CASCADE, null=True, blank=True, related_name='roadmap_steps')
    pdf_document = models.ForeignKey(PDFDocument, on_delete=models.CASCADE, null=True, blank=True, related_name='roadmap_steps')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order']

    def __str__(self):
        return f'Roadmap step {self.order}: {self.title}'


class Activity(models.Model):
    ACTIVITY_TYPES = [
        ('topic_search', 'Topic Search'),
        ('pdf_upload', 'PDF Upload'),
        ('quiz_taken', 'Quiz Taken'),
        ('flashcard_viewed', 'Flashcard Viewed'),
        ('roadmap_viewed', 'Roadmap Viewed'),
        ('flowchart_viewed', 'Flowchart Viewed'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='activities')
    activity_type = models.CharField(max_length=50, choices=ACTIVITY_TYPES)
    reference_id = models.PositiveIntegerField(null=True, blank=True)
    description = models.CharField(max_length=500, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f'{self.user.username} - {self.activity_type} at {self.timestamp}'
