# ✦ Lumina — AI-Powered Learning Platform

> Your personal AI tutor. Search any topic or upload a PDF and instantly get summaries, flashcards, quizzes, roadmaps, and flowcharts.

---

## Stack

| Layer    | Tech                              |
|----------|-----------------------------------|
| Frontend | HTML + Vanilla JS (single-file)   |
| Backend  | Python Django + DRF               |
| Database | SQLite (dev) / PostgreSQL (prod)  |
| AI       | Groq API (llama3-70b-8192)        |

---

## Quick Start

### 1. Backend Setup

```bash
cd lumina/backend

# Create virtual environment
python -m venv venv
source venv/bin/activate     # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set environment variables
export GROQ_API_KEY="your_groq_api_key_here"
export SECRET_KEY="your-django-secret-key"

# Run migrations
python manage.py makemigrations core
python manage.py migrate

# Create superuser (optional)
python manage.py createsuperuser

# Start server
python manage.py runserver
```

Backend runs at: http://localhost:8000

### 2. Frontend Setup

Open `lumina_frontend.html` directly in your browser, or serve it:

```bash
# Quick Python server
python -m http.server 3000
# Then open http://localhost:3000/lumina_frontend.html
```

The frontend is pre-configured to connect to `http://localhost:8000/api`.

---

## API Reference

### Authentication
```
POST /api/signup       { username, password, email?, first_name? }
POST /api/login        { username, password }
POST /api/logout       (requires Token)
```

### Topics
```
POST /api/topics       { title } → generates AI content, returns Topic
GET  /api/topics/{id}  → Topic with all generated materials
```

### PDF
```
POST /api/upload-pdf   multipart/form-data { file: PDF }
```

### AI Generation (all require topic_id OR pdf_id)
```
POST /api/generate-summary      { topic_id|pdf_id }
POST /api/generate-flashcards   { topic_id|pdf_id }
POST /api/generate-quiz         { topic_id|pdf_id }
POST /api/generate-flowchart    { topic_id|pdf_id }
POST /api/generate-roadmap      { topic_id|pdf_id }
```

### Dashboard
```
GET /api/dashboard     → stats + recent topics + recent activity
```

All protected endpoints require: `Authorization: Token <token>`

---

## Project Structure

```
lumina/
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── lumina/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   └── core/
│       ├── models.py        ← All DB models
│       ├── serializers.py   ← DRF serializers
│       ├── views.py         ← All API views
│       ├── urls.py          ← URL routing
│       ├── ai_service.py    ← Groq AI integration
│       └── admin.py
└── lumina_frontend.html     ← Complete React-style frontend
```

---

## Features

- 🔍 **Topic Search** — AI-generated educational content on any topic
- 📄 **PDF Upload** — Extract text and generate learning materials
- 📋 **Smart Summaries** — Bullet-point breakdown
- 🃏 **Flashcards** — Flip-card Q&A with navigation
- 🧠 **Adaptive Quiz** — Multiple choice with scoring and explanations
- 🔄 **Flowchart** — Step-by-step visual process flow
- 🗺️ **Roadmap** — Structured learning path with difficulty badges
- 🎙️ **Voice Input** — Web Speech API for hands-free search
- 🔊 **Text-to-Speech** — Listen to any content read aloud
- 📊 **Dashboard** — Stats, activity log, saved content

---

## Production Deployment

1. Switch to PostgreSQL in `settings.py`
2. Set `DEBUG=False`
3. Configure `ALLOWED_HOSTS`
4. Use gunicorn: `gunicorn lumina.wsgi`
5. Serve frontend via Nginx or deploy to Vercel/Netlify

---

## Get Your Groq API Key

1. Visit [console.groq.com](https://console.groq.com)
2. Create a free account
3. Generate an API key
4. Set `GROQ_API_KEY=your_key` as environment variable
