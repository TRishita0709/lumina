#!/usr/bin/env bash
# Lumina Quick Setup Script
# Usage: bash setup.sh YOUR_GROQ_API_KEY

set -e

GROQ_KEY=${1:-"YOUR_GROQ_API_KEY_HERE"}

echo ""
echo "╔══════════════════════════════════════╗"
echo "║         Lumina AI Platform           ║"
echo "║         Quick Setup Script           ║"
echo "╚══════════════════════════════════════╝"
echo ""

# ── Backend ────────────────────────────────────────────────────
echo "→ Setting up Django backend..."
cd backend

python -m venv venv
source venv/bin/activate

pip install -r requirements.txt --quiet

# Write .env
cat > .env <<EOF
SECRET_KEY=$(python -c "import secrets; print(secrets.token_urlsafe(50))")
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
GROQ_API_KEY=$GROQ_KEY
USE_POSTGRES=False
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
EOF

python manage.py makemigrations api
python manage.py migrate

echo "✔ Backend ready"

# ── Frontend ───────────────────────────────────────────────────
cd ../frontend
echo "→ Installing frontend dependencies..."
npm install --silent
echo "✔ Frontend ready"

cd ..

echo ""
echo "╔══════════════════════════════════════╗"
echo "║            Setup Complete! 🚀         ║"
echo "╠══════════════════════════════════════╣"
echo "║  Backend:  cd backend && source      ║"
echo "║            venv/bin/activate &&      ║"
echo "║            python manage.py runserver║"
echo "║                                      ║"
echo "║  Frontend: cd frontend && npm run dev║"
echo "║                                      ║"
echo "║  App URL:  http://localhost:5173     ║"
echo "╚══════════════════════════════════════╝"
echo ""
