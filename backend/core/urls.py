from django.urls import path
from . import views

urlpatterns = [
    # Auth
    path('signup', views.SignupView.as_view()),
    path('login', views.LoginView.as_view()),
    path('logout', views.LogoutView.as_view()),

    # Topics
    path('topics', views.TopicCreateView.as_view()),
    path('topics/<int:pk>', views.TopicDetailView.as_view()),

    # PDF
    path('upload-pdf', views.PDFUploadView.as_view()),

    # AI Generation
    path('generate-summary', views.GenerateSummaryView.as_view()),
    path('generate-flashcards', views.GenerateFlashcardsView.as_view()),
    path('generate-quiz', views.GenerateQuizView.as_view()),
    path('generate-flowchart', views.GenerateFlowchartView.as_view()),
    path('generate-roadmap', views.GenerateRoadmapView.as_view()),

    # Dashboard
    path('dashboard', views.DashboardView.as_view()),
]
