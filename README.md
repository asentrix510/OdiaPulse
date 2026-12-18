# OdiaPulse (ଓଡ଼ିଆ ପଲ୍ସ)

**Your everyday connection to Odisha.**  
A bilingual (**English & ଓଡ଼ିଆ**), hyperlocal regional platform covering all **30 districts of Odisha** — combining a deterministic astronomical Odia Panjika, curated cultural festivals, Odisha news dispatches, live district weather & air quality, citizen utilities, and Web Push reminders.

**Live App:** [https://odia-pulse.vercel.app](https://odia-pulse.vercel.app)  
**API Health:** [https://odiapulse.onrender.com/api/v1/health/live](https://odiapulse.onrender.com/api/v1/health/live)

---

## Highlights

- **Bilingual Everywhere (EN / ଓଡ଼ିଆ):** Instant client-side language switching without page reloads across navigation, UI labels, Panjika terms, weather alerts, and welfare schemes.
- **30-District Hyperlocal Personalization:** Auto-detects location or lets users switch between all 30 Odisha districts (`Khordha`, `Puri`, `Cuttack`, `Balasore`, `Sambalpur`, etc.).
- **Light & Dark Editorial Themes:** Responsive desktop & mobile layouts with accessible navigation, safe-area support, and PWA installability.
- **Fast & Resilient by Design:** Multi-layer caching (frontend stale-while-revalidate + IndexedDB offline calendar cache + backend Redis/LRU TTL caching), background startup warming, and zero AI/LLM runtime dependencies.

---

## Features

- **Daily Briefing (`/`):** Time-aware bilingual greeting, Konark Panjika summary card, live weather & severe weather alert banner, morning dispatches with newspaper attribution, daily cultural highlight, and upcoming observance countdown.
- **Odia Panjika & Calendar (`/calendar`):** Monthly grid, animated daily Panjika, and annual overview featuring *Sauramana* & *Purnimanta* months, automatic *Adhika Masa*, multi-day IST `TithiWindow`s, intra-day transitions, solar/lunar timings, and IndexedDB offline support.
- **Festivals & Cultural Observances (`/festivals`):** 28 curated Odia festivals and lunar observances with verified 2025–2027 dates, countdowns, history, rituals, traditional foods, and regional variations.
- **Odisha News (`/news`):** District-prioritized RSS reader aggregating feeds from `OdishaTV`, `Pragativadi`, `OrissaPOST`, `Sambad English`, `The Hindu - Odisha`, `PIB India`, and `The Hindu - National` across 8 categories.
- **Weather & Air Quality (`/weather`):** Open-Meteo 24-hour & 7-day forecasts, US AQI (PM2.5 / PM10), and rule-based Odisha heatwave, thunderstorm (*Kalabaisakhi*), heavy rainfall, and cyclonic gust alerts.
- **Utility Hub (`/utilities`):** Emergency & citizen helplines (`112`, `108`, `181`, `1070 / 1077`, `1930`), Odisha welfare schemes (`Subhadra Yojana`, `CM-KISAN`, `Gopabandhu Jan Arogya Yojana`, `Mission Shakti`, `Mamata Yojana`), INR currency rates, and agricultural portals.
- **Smart Push Reminders:** Anonymous VAPID Web Push subscriptions + preview reminders across 9 customizable observance preferences.

---

## Tech Stack & Architecture

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router v7, Motion, Lucide React, PWA (`sw.js` + `manifest.webmanifest`) |
| **Backend** | Python 3.12, FastAPI, Pydantic v2, Async SQLAlchemy 2.0, Alembic, `httpx`, `feedparser`, APScheduler, `pywebpush` |
| **Data & Cache** | PostgreSQL (Neon) / SQLite (`aiosqlite` dev fallback), Redis (Upstash) with bounded in-memory LRU+TTL fallback |
| **Production Infra** | Vercel (Frontend), Render Docker Web Service (Backend), Neon (PostgreSQL), Upstash (Redis), GitHub Actions CI |

---

## Repository Structure

```text
OdiaPulse/
├── backend/
│   ├── alembic/                  # Database schema migrations
│   ├── app/
│   │   ├── briefing/             # Daily Briefing aggregation service & routes
│   │   ├── calendar/             # Astronomical Panjika engine, schemas & routes
│   │   ├── database/             # Async SQLAlchemy engine, ORM models & pooling
│   │   ├── festivals/            # Seed data, festival queries & observance countdowns
│   │   ├── location/             # 30 Odisha districts & coordinate resolver
│   │   ├── news/                 # RSS feed fetcher, deduplicator & query service
│   │   ├── notifications/        # VAPID Web Push subscriptions & reminder generator
│   │   ├── utilities/            # FX rates, Odisha schemes & emergency helplines
│   │   ├── weather/              # Open-Meteo weather, AQI & Odisha alert rules
│   │   ├── cache.py              # Hybrid Redis + bounded LRU/TTL cache backend
│   │   ├── config.py             # Typed environment configuration & validation
│   │   ├── main.py               # FastAPI lifespan, middleware & health probes
│   │   ├── middleware.py         # Request-ID logging, security headers & rate limiter
│   │   ├── scheduler.py          # DB-leased APScheduler jobs (IST)
│   │   └── worker.py             # Standalone background worker entrypoint
│   ├── tests/                    # Backend pytest integration & unit tests
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── public/                   # PWA manifest, Service Worker, icons & images
│   ├── src/
│   │   ├── app/                  # Router & chunk prefetching
│   │   ├── components/           # Reusable UI primitives, layout, nav & drawers
│   │   ├── data/                 # Static fallback dataset for 30 Odisha districts
│   │   ├── features/             # Dashboard, Calendar, Festivals, News, Weather & Utilities
│   │   ├── hooks/                # Language, Theme, Locality, Notifications & SWR API hooks
│   │   ├── locales/              # English & Odia localization dictionaries
│   │   ├── services/             # REST client, SWR cache & IndexedDB calendar cache
│   │   └── types/                # Shared TypeScript API contracts
│   ├── Dockerfile                # Production Nginx frontend image
│   ├── vercel.json               # SPA rewrites & SW cache headers
│   └── package.json
├── .github/workflows/ci.yml      # Automated backend pytest + frontend test & build CI
├── docker-compose.yml            # Full 5-container stack (postgres, redis, api, worker, web)
├── render.yaml                   # Render Blueprint specification
├── DEPLOYMENT.md                 # Step-by-step cloud deployment guide
└── prd.md                        # Product requirements document
```

---

## Core API Endpoints (`/api/v1`)

| Endpoint | Purpose |
|---|---|
| `GET /health`, `/health/live`, `/health/ready` | Process liveness & database/Redis readiness probes |
| `GET /locations/districts`, `/locations/resolve` | List 30 districts & resolve GPS coordinates |
| `GET /briefing/today` | Aggregated homepage briefing for a district |
| `GET /calendar/today`, `/day/{date}`, `/month/{y}/{m}`, `/year/{y}` | Bilingual Odia Panjika & calendar views |
| `GET /festivals`, `/festivals/upcoming`, `/festivals/{slug}` | Curated festivals, search & Tithi countdowns |
| `GET /news`, `POST /news/refresh` | Hyperlocal Odisha news feed & admin-protected RSS refresh |
| `GET /weather` | District forecast, US AQI & Odisha weather alerts |
| `GET /utilities/overview`, `/schemes`, `/helplines`, `/currency` | Citizen utilities, welfare schemes & FX rates |
| `GET /notifications/vapid-public-key`, `/upcoming-reminders` | VAPID Web Push config & reminder previews |
| `POST /notifications/subscribe`, `PATCH /preferences` | Browser push subscription & preference management |

---

## Local Development

### Option A — Run Backend & Frontend Separately (SQLite + Local Cache)

**1. Backend**
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
.\.venv\Scripts\alembic.exe upgrade head
.\.venv\Scripts\uvicorn.exe app.main:app --reload --host 127.0.0.1 --port 8000
```

**2. Frontend**
```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** (API docs available at **http://127.0.0.1:8000/docs** when `ENVIRONMENT=development`).

### Option B — Full Production-Style Stack with Docker Compose

Runs `postgres`, `redis`, `api` (2 Uvicorn workers + Alembic migrations), `worker` (dedicated APScheduler), and `web` (Nginx):

```powershell
docker compose up --build
```

Open **http://localhost:3000** (or API directly at **http://localhost:8000**).

---

## Running Tests & Builds

```powershell
# Backend test suite
cd backend
.\.venv\Scripts\python.exe -m pytest -v

# Frontend unit tests & production bundle check
cd frontend
npm test
npm run build
```

---

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for the step-by-step free cloud deployment guide (**Neon PostgreSQL + Upstash Redis + Render Docker + Vercel + UptimeRobot**).
