from django.urls import path
from . import views

urlpatterns = [
    # Auth
    path('signup/', views.signup, name='signup'),
    path('login/', views.login, name='login'),
    path('logout/', views.logout, name='logout'),
    path('me/', views.me, name='me'),

    # Topics
    path('topics/', views.create_topic, name='create-topic'),
    path('topics/list/', views.list_topics, name='list-topics'),
    path('topics/<int:topic_id>/', views.get_topic, name='get-topic'),

    # PDF
    path('upload-pdf/', views.upload_pdf, name='upload-pdf'),
    path('pdfs/<int:pdf_id>/', views.get_pdf, name='get-pdf'),

    # AI Generation
    path('generate-summary/', views.generate_summary, name='generate-summary'),
    path('generate-flashcards/', views.generate_flashcards, name='generate-flashcards'),
    path('generate-quiz/', views.generate_quiz, name='generate-quiz'),
    path('generate-flowchart/', views.generate_flowchart, name='generate-flowchart'),
    path('generate-roadmap/', views.generate_roadmap, name='generate-roadmap'),

    # Dashboard
    path('dashboard/', views.dashboard, name='dashboard'),
]
