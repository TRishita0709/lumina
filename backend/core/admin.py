from django.contrib import admin
from .models import Topic, PDFDocument, Summary, Flashcard, Quiz, FlowchartStep, RoadmapStep, Activity

admin.site.register(Topic)
admin.site.register(PDFDocument)
admin.site.register(Summary)
admin.site.register(Flashcard)
admin.site.register(Quiz)
admin.site.register(FlowchartStep)
admin.site.register(RoadmapStep)
admin.site.register(Activity)
