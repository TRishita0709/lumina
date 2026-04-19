# Lumina — AI Learning Platform

> Your personal AI tutor. Search any topic or upload a PDF and instantly get structured content, flashcards, quizzes, roadmaps, and flowcharts — powered by Groq Llama 3.

---

## Tech Stack

| Layer      | Technology                                |
|------------|-------------------------------------------|
| Frontend   | React 18 + Vite, Tailwind CSS, Framer Motion, React Router |
| Backend    | Python Django 4.2, Django REST Framework  |
| Database   | SQLite (dev) / PostgreSQL (prod)          |
| AI         | Groq API (Llama 3 70B)                    |
| Auth       | JWT via djangorestframework-simplejwt     |

---

## Project Structure

```
lumina/
├── backend/
│   ├── api/
│   │   ├── migrations/
│   │   ├── models.py          # All database models
│   │   ├── serializers.py     # DRF serializers
│   │   ├── views.py           # API views
│   │   ├── urls.py            # API routes
│   │   ├── groq_service.py    # Groq AI integration
│   │   └── pdf_service.py     # PDF text extraction
│   ├── lumina_backend/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── client.js          # Fetch wrapper with JWT
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── TopicSearchBar.jsx  # Search + voice input
    │   │   ├── PDFUploader.jsx     # Drag & drop PDF upload
    │   │   ├── StandaloneToolPage.jsx
    │   │   ├── GenerateButton.jsx
    │   │   ├── LoadingScreen.jsx
    │   │   └── Spinner.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx     # JWT auth state
    │   ├── hooks/
    │   │   └── useVoice.js         # STT + TTS hooks
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── Login.jsx
    │   │   ├── Signup.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── ContentPage.jsx     # Topic/PDF viewer with tabs
    │   │   ├── QuizPage.jsx
    │   │   ├── FlashcardsPage.jsx
    │   │   ├── RoadmapPage.jsx
    │   │   └── FlowchartPage.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    └── package.json
```

---

## Quick Start

### 1. Get a Groq API Key

Sign up at https://console.groq.com and create a free API key.

---

### 2. Backend Setup

```bash
cd lumina/backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and set your GROQ_API_KEY

# Run migrations
python manage.py makemigrations
python manage.py migrate

# Create admin superuser (optional)
python manage.py createsuperuser

# Start the server
python manage.py runserver
```

The Django API will be live at: http://localhost:8000/api/

---

### 3. Frontend Setup

```bash
cd lumina/frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

The React app will be live at: http://localhost:5173

Vite proxies `/api` requests to Django automatically.

---

## Environment Variables (backend/.env)

```env
SECRET_KEY=your-django-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxx
USE_POSTGRES=False
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

---

## API Endpoints

### Auth
| Method | Endpoint         | Description              |
|--------|------------------|--------------------------|
| POST   | /api/signup/     | Register new user        |
| POST   | /api/login/      | Login, receive JWT       |
| POST   | /api/logout/     | Logout (blacklist token) |
| GET    | /api/me/         | Get current user info    |

### Topics
| Method | Endpoint                | Description                     |
|--------|-------------------------|---------------------------------|
| POST   | /api/topics/            | Search topic → generate content |
| GET    | /api/topics/{id}/       | Get topic with all content      |
| GET    | /api/topics/list/       | List user's topics              |

### PDF
| Method | Endpoint           | Description                    |
|--------|--------------------|--------------------------------|
| POST   | /api/upload-pdf/   | Upload PDF → extract + summarise |
| GET    | /api/pdfs/{id}/    | Get PDF document with content  |

### AI Generation
| Method | Endpoint                     | Body                            |
|--------|------------------------------|---------------------------------|
| POST   | /api/generate-summary/       | `{topic_id}` or `{text}`       |
| POST   | /api/generate-flashcards/    | `{topic_id}` or `{text}`       |
| POST   | /api/generate-quiz/          | `{topic_id}` or `{text}`       |
| POST   | /api/generate-flowchart/     | `{topic_id}` or `{text}`       |
| POST   | /api/generate-roadmap/       | `{topic_id}` or `{text}`       |

### Dashboard
| Method | Endpoint        | Description                   |
|--------|-----------------|-------------------------------|
| GET    | /api/dashboard/ | Stats + recent activity       |

---

## Database Models

```
User (Django auth)
├── Topic            ← title, content, created_by, created_at
├── PDFDocument      ← file, extracted_text, uploaded_by, created_at
├── Summary          ← content → linked to Topic OR PDFDocument
├── Flashcard        ← question, answer → linked to Topic OR PDFDocument
├── QuizQuestion     ← question, options[], correct_answer, explanation
├── FlowchartStep    ← order, step, description
├── RoadmapStep      ← order, title, description, difficulty, time_estimate
└── Activity         ← user, activity_type, reference_id, timestamp
```

---

## Features

### Topic-Based Learning
1. User types or speaks a topic
2. Django calls Groq API → generates structured educational content
3. Content stored in database associated with the user
4. Tabs generate Summary, Flashcards, Quiz, Flowchart, Roadmap on demand

### PDF-Based Learning
1. User uploads a PDF (drag & drop or click)
2. Backend extracts text with PyPDF2
3. Groq generates Summary automatically on upload
4. All other tools available via tabs

### Voice Features
- 🎙️ **Speech-to-Text**: Click mic icon in search bar, speak your topic
- 🔊 **Text-to-Speech**: Click "Listen" on Summary tab to hear content read aloud

### Flashcard Deck
- Flip animation (CSS 3D transform)
- "Got it / Still learning" tracking
- Progress bar showing mastery

### Interactive Quiz
- Multiple choice with instant feedback
- Correct/wrong answer highlighting
- Explanation revealed after submission
- Score summary

### Flowchart Visualizer
- Vertical step-by-step flow
- Animated connector line
- Completion indicator

### Learning Roadmap
- Milestone-based structure
- Difficulty badges (Beginner / Intermediate / Advanced)
- Time estimate per step

---

## Production Deployment

### Backend (PostgreSQL)

```env
USE_POSTGRES=True
DB_NAME=lumina_prod
DB_USER=postgres
DB_PASSWORD=your-secure-password
DB_HOST=your-db-host
DEBUG=False
SECRET_KEY=your-production-secret-key
ALLOWED_HOSTS=yourdomain.com
CORS_ALLOWED_ORIGINS=https://yourdomain.com
```

```bash
python manage.py collectstatic
gunicorn lumina_backend.wsgi:application
```

### Frontend

```bash
npm run build
# Deploy /dist to Vercel, Netlify, or any static host
```

---

## Design System

| Token          | Value                |
|----------------|----------------------|
| Background     | `slate-950` (#020617)|
| Primary        | `emerald-500` (#10b981)|
| Cards          | `slate-900/60` + blur|
| Radius         | `rounded-2xl`        |
| Display font   | Syne (Google Fonts)  |
| Body font      | DM Sans              |
| Mono font      | JetBrains Mono       |

---

## License

MIT — build something great with it.
