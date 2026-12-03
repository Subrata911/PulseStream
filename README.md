# Music Streaming System

Full-stack Spotify-inspired Music Streaming Web Application with separate **User**, **Artist**, and **Admin** dashboards.

## Tech Stack
- **Frontend**: React.js + Vite + Tailwind CSS + Lucide Icons
- **Backend**: Python + Django + Django REST Framework + Simple JWT
- **Database**: MySQL Community Edition (`music_streaming_db`)

## Local Development Setup

### 1. Backend (Django)
```bash
cd backend
./venv/bin/python manage.py migrate
./venv/bin/python manage.py runserver 8000
```

### 2. Frontend (React + Vite)
```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.
