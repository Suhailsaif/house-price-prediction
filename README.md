# House Price Prediction — Full Solution

An end-to-end system: a machine-learning API (Task 1) plus a unified Next.js
portal hosting two independent applications that both consume that model
(Task 2). The entire stack is Python + Next.js/TypeScript — no Java, no
external database.

---

## 1. High-level architecture

```
                         ┌────────────────────────┐
                         │   Next.js Portal (3000) │
                         │  (frontend, App Router) │
                         └───────┬────────┬────────┘
                    /api/app1/*  │        │  /api/app2/*
                                 ▼        ▼
                   ┌───────────────┐  ┌───────────────┐
                   │ App1 Backend  │  │ App2 Backend  │
                   │ FastAPI :9001 │  │ FastAPI :9002 │
                   │ (estimator)   │  │ (market data) │
                   └───────┬───────┘  └───────┬───────┘
                           │   both call        │
                           └────────┬───────────┘
                                    ▼
                        ┌───────────────────────┐
                        │  Task 1: ML API :8000  │
                        │  FastAPI + scikit-learn│
                        └───────────────────────┘
```

- The **Next.js frontend never calls the backends directly from the browser
  by URL** — it uses Next.js rewrites (`next.config.js`) so the browser only
  ever talks to `/api/app1/...` and `/api/app2/...`, which Next.js proxies
  server-side to the real backend URLs (configurable via env vars). This
  avoids CORS issues and keeps backend addresses out of client code.
- **App1** and **App2** are independent FastAPI services — each could be
  deployed, scaled, or replaced on its own.
- Both backends call the **Task 1 ML API** over HTTP (`httpx`) — they don't
  re-implement the model, they consume it, exactly like the assignment asks.

---

## 2. Repository layout

```
proj/
├── docker-compose.yml              # runs all 4 services together
├── README.md                       # this file
│
├── task1-ml-api/                   # -- TASK 1 --
│   ├── app/
│   │   ├── main.py                 # FastAPI app: /predict, /predict/batch,
│   │   │                           #   /model-info, /health
│   │   ├── train.py                # loads CSV -> trains LinearRegression ->
│   │   │                           #   saves model.pkl (model+features+metrics)
│   │   └── schemas.py              # Pydantic request/response models
│   ├── data/
│   │   ├── House_Price_Dataset.csv
│   │   └── Test_Data_For_Prediction.csv
│   ├── requirements.txt
│   ├── Dockerfile                  # trains the model at image build time
│   └── README.md
│
└── task2-portal/                   # -- TASK 2 --
    ├── frontend/                   # Next.js 14, App Router, TypeScript
    │   ├── app/
    │   │   ├── layout.tsx          # shared layout + <Nav/>
    │   │   ├── loading.tsx         # layout-level loading state
    │   │   ├── error.tsx           # layout-level error boundary
    │   │   ├── page.tsx            # portal home (links to both apps)
    │   │   ├── app1-estimator/
    │   │   │   ├── page.tsx        # Server Component: fetches /model-info
    │   │   │   ├── EstimatorForm.tsx   # Client Component: form, chart, history
    │   │   │   ├── history/page.tsx    # full history table
    │   │   │   └── compare/page.tsx    # side-by-side comparison (up to 4)
    │   │   └── app2-market/
    │   │       ├── page.tsx        # Server Component: fetches /market/stats
    │   │       └── Dashboard.tsx   # Client Component: filters, charts,
    │   │                          #   what-if tool, CSV/PDF export
    │   ├── components/Nav.tsx      # shared navigation bar
    │   ├── lib/hooks.ts            # usePrediction(), useHistory() custom hooks
    │   ├── next.config.js          # rewrites /api/app1|app2 -> backend URLs
    │   ├── tailwind.config.ts
    │   └── Dockerfile
    │
    ├── backend-app1-python/        # App1 backend (Property Value Estimator)
    │   ├── app/main.py             # POST /estimate -> validates -> calls ML API
    │   ├── requirements.txt
    │   └── Dockerfile
    │
    └── backend-app2-python/        # App2 backend (Market Analysis)
        ├── app/main.py             # GET /market/stats (cached), POST /market/what-if
        ├── data/House_Price_Dataset.csv
        ├── requirements.txt
        └── Dockerfile
```

---

## 3. Task 1 — Housing Price Prediction API

**Model**: `scikit-learn` `LinearRegression` trained on 7 features:
`square_footage, bedrooms, bathrooms, year_built, lot_size,
distance_to_city_center, school_rating` -> target `price`.

- `train.py` — 80/20 split, trains the model, computes R2, MAE, RMSE, and
  serializes `{model, features, metrics}` to `model.pkl` via `joblib`.
  Current run: **R2 = 0.98, MAE ~ $7,916**.
- `main.py` — loads `model.pkl` at startup and exposes:

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | liveness check, reports if model is loaded |
| GET | `/model-info` | returns feature coefficients, intercept, R2/MAE/RMSE |
| POST | `/predict` | single house -> `{predicted_price}` |
| POST | `/predict/batch` | `{"items":[...]}` -> `{"predictions":[...]}` |

Interactive Swagger UI is auto-generated by FastAPI at `/docs`.

---

## 4. Task 2 — Multi-Application Portal

### 4.1 Shared portal (Next.js)
- **App Router** end-to-end; `layout.tsx` renders `<Nav/>` plus `children`.
- **`loading.tsx` / `error.tsx`** at the root handle loading/error states for
  any route in the tree (React Suspense + Error Boundary conventions built
  into Next.js App Router).
- **Server Components** (`app1-estimator/page.tsx`, `app2-market/page.tsx`)
  fetch initial data (model metadata / market stats) on the server before
  the page ever reaches the browser.
- **Client Components** (`EstimatorForm.tsx`, `Dashboard.tsx`) handle
  interactivity: form state, validation, charts (`recharts`), local history.
- **Custom hooks** (`lib/hooks.ts`):
  - `usePrediction()` — calls the App1 backend, tracks loading/error state.
  - `useHistory()` — persists past estimates to `localStorage`
    (see database note below), provides `add()`/`clear()`.
- **Tailwind CSS** for styling; a small `brand` color scale defined in
  `tailwind.config.ts` for a consistent look across both apps.

### 4.2 App1 — Property Value Estimator (Python backend)
- **Frontend**: form covering all 7 model features, inline client-side
  validation (range checks with error messages), result shown as a table
  *and* a bar chart, a history panel (last 50 estimates), and a `/compare`
  page to view up to 4 saved estimates side-by-side.
- **Backend** (`backend-app1-python/app/main.py`): a thin FastAPI service
  that validates the incoming form with Pydantic, then calls
  `POST {ML_API_URL}/predict` on the Task 1 container and relays the result.
  Returns `502` with a clear message if the ML API is unreachable.

### 4.3 App2 — Property Market Analysis (Python backend)
> Originally specified as Java/Spring Boot; rebuilt in FastAPI per request —
> same responsibilities, same endpoints, all-Python stack.

- **Frontend**: interactive dashboard — a bedroom-count filter, aggregate
  stat cards (count / avg / median price), a line chart of average price by
  bedroom count, a sortable segment table, a "what-if" panel that sends a
  hypothetical property straight to the ML model, and CSV export (client-side
  blob download) plus PDF export (`window.print()`).
- **Backend** (`backend-app2-python/app/main.py`): loads the CSV into a
  pandas DataFrame once at startup; `GET /market/stats?minBedrooms=N` groups
  and aggregates it, wrapped in `functools.lru_cache` so repeated requests
  with the same filter skip recomputation (the caching requirement from the
  spec, done Python-style instead of Spring's `@Cacheable`). `POST
  /market/what-if` forwards the payload to the Task 1 ML API and returns its
  prediction.

---

## 5. Data & storage — what's persisted and where

There is **no database** in this project:

- The dataset (`House_Price_Dataset.csv`, 50 rows) is small and static, so
  both Python backends simply load it into memory (pandas) at process
  startup — no ORM, no migrations needed.
- The trained model is a flat file (`model.pkl`), not a DB row.
- App1's "estimate history" and "compare" features store data in the
  **browser's `localStorage`** — there's no server-side persistence of user
  activity, so no accounts/sessions are needed for this demo.

If a real deployment needed to persist history across devices/sessions, the
natural extension is: add a small table (SQLite for simplicity, or Postgres
for production) in `backend-app1-python`, expose `GET/POST /history`, and
have `useHistory()` call that instead of `localStorage`.

---

## 6. Running the project

### Docker Compose (recommended)
```bash
docker compose up --build
```
| Service | URL |
|---|---|
| Portal | http://localhost:3000 |
| ML API Swagger | http://localhost:8000/docs |
| App1 backend docs | http://localhost:9001/docs |
| App2 backend docs | http://localhost:9002/docs |

### Manual / dev mode
```bash
# 1) Task 1 ML API
cd task1-ml-api
pip install -r requirements.txt
python app/train.py
uvicorn app.main:app --reload --port 8000

# 2) App1 backend
cd task2-portal/backend-app1-python
pip install -r requirements.txt
uvicorn app.main:app --reload --port 9001

# 3) App2 backend
cd task2-portal/backend-app2-python
pip install -r requirements.txt
uvicorn app.main:app --reload --port 9002

# 4) Frontend
cd task2-portal/frontend
npm install
npm run dev
```
Visit http://localhost:3000.

---

## 7. Environment variables

| Variable | Used by | Default | Purpose |
|---|---|---|---|
| `ML_API_URL` | App1 & App2 backends | `http://localhost:8000` | where the Task 1 model lives |
| `APP1_BACKEND_URL` | frontend (server-side) | `http://localhost:9001` | Next.js rewrite target for `/api/app1/*` |
| `APP2_BACKEND_URL` | frontend (server-side) | `http://localhost:9002` | Next.js rewrite target for `/api/app2/*` |

In Docker Compose these are set automatically to the internal service
hostnames (`ml-api`, `app1-backend`, `app2-backend`).

---

## 8. Push to GitHub
```bash
git init
git add .
git commit -m "Housing price model + multi-app portal"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

## 9. Known simplifications (worth mentioning if asked in the interview)
- History/comparison data lives in `localStorage`, not a database.
- PDF export uses the browser's native print dialog rather than a PDF
  generation library.
- Caching is in-process (`lru_cache`) rather than a distributed cache like
  Redis — fine for a single-instance demo, not for horizontal scaling.
- The regression model is a plain `LinearRegression` — good enough for this
  dataset size (50 rows), but a real production model would likely use
  more data, feature engineering, and possibly a tree-based model
  (e.g., `RandomForestRegressor` or `XGBoost`) with cross-validation.