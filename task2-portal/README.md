# Task 2 — Multi-Application Next.js Portal (All-Python)

## Dev mode (no Docker)
1. Start Task 1 ML API (port 8000) — see ../task1-ml-api/README.md
2. App1 backend:
       cd backend-app1-python && pip install -r requirements.txt
       uvicorn app.main:app --reload --port 9001
3. App2 backend:
       cd backend-app2-python && pip install -r requirements.txt
       uvicorn app.main:app --reload --port 9002
4. Frontend:
       cd frontend && npm install && npm run dev
   Visit http://localhost:3000
