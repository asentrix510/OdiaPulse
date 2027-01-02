<div align="center">
  <img src="./frontend/public/icon.svg" width="84" height="84" alt="OdiaPulse Konark Pulse Logo" />

  <h1>OdiaPulse <span style="font-weight:400;">(ଓଡ଼ିଆ ପଲ୍ସ)</span></h1>

  <p><strong>Your everyday digital companion for Odisha.</strong><br/>
  A fast, bilingual (<strong>English &amp; ଓଡ଼ିଆ</strong>) hyperlocal platform built for all <strong>30 districts</strong> — uniting an astronomical Odia Panjika, curated festivals, Odisha news, resilient weather &amp; AQI, verified Govt &amp; Private jobs, citizen utilities, and smart push reminders.</p>

  <p>
    <a href="https://odia-pulse.vercel.app"><strong>Launch Live App ↗</strong></a> ·
    <a href="https://odiapulse.onrender.com/api/v1/health/live">API Status</a> ·
    <a href="./DEPLOYMENT.md">Deploy Guide</a> ·
    <a href="#api-reference">API Reference</a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Live-odia--pulse.vercel.app-B91C1C?style=flat-square" alt="Live App" />
    <img src="https://img.shields.io/badge/Odisha-30%20Districts-0E0E10?style=flat-square" alt="30 Districts" />
    <img src="https://img.shields.io/badge/Language-EN%20%7C%20%E0%AC%93%E0%AC%A1%E0%AC%BC%E0%AC%BF%E0%AC%86-B91C1C?style=flat-square" alt="Bilingual EN and Odia" />
    <img src="https://img.shields.io/badge/Frontend-React%2019%20%2B%20Vite%206-111827?style=flat-square" alt="React 19 + Vite 6" />
    <img src="https://img.shields.io/badge/Backend-FastAPI%20%2B%20PostgreSQL-111827?style=flat-square" alt="FastAPI + PostgreSQL" />
    <img src="https://img.shields.io/badge/PWA-Installable-059669?style=flat-square" alt="Installable PWA" />
  </p>
</div>

---

## Why OdiaPulse?

Everyday information across Odisha is scattered across PDF Panjikas, disconnected government portals, cluttered news sites, and unverified job forwards. **OdiaPulse** brings the essentials into one crisp, editorial, ad-free workspace designed for speed, accuracy, and offline resilience.

- **One place, every morning** — Panjika, weather alerts, local headlines, festivals, jobs, and helplines tailored to your district.
- **Truly bilingual** — instant **English ↔ ଓଡ଼ିଆ** switching across UI, astronomy terms, weather advisories, welfare schemes, and job filters without page reloads.
- **Verified & copyright-safe** — deterministic astronomical math (no LLM hallucinations), official portal links for jobs & schemes, short attributed RSS excerpts, and verified CC/public-domain photography.
- **Built for real networks** — multi-layer caching (in-memory SWR + IndexedDB offline calendar + Redis/LRU backend), multi-source weather failover, and zero-login anonymous Web Push reminders.

---

## Product Suite

| Module | Route | What Users Get |
|---|---|---|
| **Daily Briefing** | `/` | Time-aware bilingual greeting, Konark Panjika card, live district weather & alerts, attributed morning dispatches, cultural highlight, upcoming observance countdown, and district places-to-visit accordion gallery. |
| **Odia Panjika & Calendar** | `/calendar` | Monthly grid, animated Daily Panjika, and annual overview featuring *Sauramana* & *Purnimanta* months, automatic *Adhika Masa*, IST `TithiWindow`s, intra-day transitions, sunrise/sunset/moonrise/moonset, and offline IndexedDB caching. |
| **Festivals & Observances** | `/festivals` | **28 curated Odia festivals** and lunar observances with verified 2025–2027 dates, countdowns, significance, history, rituals, traditional foods, and regional variations. |
| **Odisha News** | `/news` | Hyperlocal RSS reader prioritizing your selected district across 8 categories — aggregating `OdishaTV`, `Pragativadi`, `OrissaPOST`, `Sambad English`, `The Hindu - Odisha`, `PIB India`, and `The Hindu - National`. |
| **Odisha Jobs Portal** | `/jobs` | **Odisha-only Govt & Private** opportunities combining **55 curated official notices** + live feeds (`FreeJobAlert Odisha`, `Google News Odisha/IT/Private`, and live `CSM Technologies` careers) — **160+ active openings** in live verification. Filter by **Govt vs. Private**, **Age (+ relaxation toggle)**, **Role**, **Qualification**, **Sector**, **Apply Mode**, **District**, **Closing Soon**, **Verified Only**, **Search**, and **Saved** bookmarks (`localStorage`), plus a **49-portal** official Odisha directory (Govt, PSUs, Institutes, IT employers, Steel/Industry, Healthcare, Banking & Hospitality). |
| **Weather & Air Quality** | `/weather` | 24-hour & 7-day district forecasts, US AQI (PM2.5 / PM10), and rule-based Odisha heatwave, *Kalabaisakhi* thunderstorm, heavy rain, and gust alerts — with resilient failover across **Open-Meteo → MET Norway → browser direct fetch**. |
| **Utility Hub** | `/utilities` | One-tap emergency & citizen helplines (`112`, `108`, `181`, `1070 / 1077`, `1930`), Odisha welfare schemes (`Subhadra Yojana`, `CM-KISAN`, `Gopabandhu Jan Arogya Yojana`, `Mission Shakti`, `Mamata Yojana`), INR reference FX rates, and agriculture portals. |

### Signature Experience Details
- **Smart Location Detection:** Auto-resolves GPS coordinates to your nearest Odisha district; prompts cleanly if you're outside Odisha.
- **District Switch Feedback:** Global animated loader keeps state transitions unmistakable when changing districts.
- **Editorial Design System:** Warm newsprint light mode & true obsidian dark mode with vermilion crimson accents (`Archivo`, `Newsreader`, `JetBrains Mono`, `Noto Sans Oriya`).
- **Anonymous Push Reminders:** Subscribe once with VAPID Web Push to get festival, Purnima, Ekadashi, and Sankranti alerts — no account or login required.
- **Installable PWA:** Works cleanly on desktop and mobile with safe-area navigation, Service Worker caching, and home-screen install support.

---

## Architecture

```mermaid
flowchart LR
    User["Browser / PWA (React 19 + TS)"] -->|"SWR + IndexedDB"| Vercel["Vercel Edge"]
    User -->|"REST /api/v1"| API["FastAPI (Render Docker)"]
    API --> Cache["Redis (Upstash) / Bounded LRU"]
    API --> DB["PostgreSQL (Neon) / SQLite dev"]
    API --> Ext["Open-Meteo · MET Norway · RSS · FJA Odisha · CSM Tech"]
    Worker["APScheduler (DB-leased IST jobs)"] --> DB
    Worker --> Ext
    Worker --> Push["Web Push (VAPID)"]
```

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router v7, Motion, GSAP, Lucide React, PWA (`sw.js` + `manifest.webmanifest`) |
| **Backend** | Python 3.12, FastAPI, Pydantic v2, Async SQLAlchemy 2.0, Alembic, `httpx`, `feedparser`, APScheduler, `pywebpush` |
| **Data & Cache** | PostgreSQL (Neon) / SQLite (`aiosqlite` dev fallback), Redis (Upstash) with bounded in-memory LRU+TTL fallback |
| **Testing & CI** | Pytest, Vitest (`11` test files / `26` tests), GitHub Actions CI |
| **Hosting** | Vercel (Frontend), Render Docker (Backend), Neon (DB), Upstash (Redis) |

---

## API Reference

All endpoints are served under `/api/v1` (interactive Swagger docs available at `/docs` when `ENVIRONMENT=development`).

| Group | Endpoints | Description |
|---|---|---|
| **Health** | `GET /health`, `/health/live`, `/health/ready` | Liveness plus DB & Redis readiness probes |
| **Locations** | `GET /locations/districts`, `/locations/resolve` | All 30 Odisha districts & GPS coordinate resolver |
| **Briefing** | `GET /briefing/today` | Aggregated district homepage briefing |
| **Calendar** | `GET /calendar/today`, `/day/{date}`, `/month/{y}/{m}`, `/year/{y}` | Deterministic Odia Panjika & calendar views |
| **Festivals** | `GET /festivals`, `/festivals/upcoming`, `/festivals/{slug}` | Curated festivals, search & Tithi countdowns |
| **News** | `GET /news`, `POST /news/refresh` | Hyperlocal Odisha news & admin-protected RSS sync |
| **Jobs** | `GET /jobs`, `GET /jobs/portals`, `POST /jobs/refresh` | Odisha Govt & Private jobs, rich filters, 49 portals & admin sync |
| **Weather** | `GET /weather` | District forecast, US AQI & Odisha severe alerts |
| **Utilities** | `GET /utilities/overview`, `/schemes`, `/helplines`, `/currency` | Schemes, emergency numbers & INR FX rates |
| **Media** | `GET /media/places`, `/media/festivals`, `/media/proxy` | Verified CC/PD places-to-visit photos & safe host proxy |
| **Notifications** | `GET /notifications/vapid-public-key`, `/upcoming-reminders`, `POST /subscribe`, `PATCH /preferences` | Anonymous VAPID Web Push subscriptions & previews |

---

## Repository Structure

```text
OdiaPulse/
├── backend/
│   ├── alembic/                  # Database migrations (incl. 0003_job_listings)
│   ├── app/
│   │   ├── briefing/             # Daily Briefing aggregation
│   │   ├── calendar/             # Astronomical Panjika engine
│   │   ├── database/             # Async SQLAlchemy ORM & pooling
│   │   ├── festivals/            # 28 curated festivals & countdowns
│   │   ├── jobs/                 # Odisha Govt & Private jobs, feeds & 49 portals
│   │   ├── location/             # 30 Odisha districts & geo resolver
│   │   ├── media/                # Verified CC/PD imagery & allow-listed proxy
│   │   ├── news/                 # RSS aggregation & deduplication
│   │   ├── notifications/        # VAPID Web Push reminders
│   │   ├── utilities/            # Helplines, welfare schemes & FX rates
│   │   ├── weather/              # Multi-source weather, AQI & alert rules
│   │   ├── cache.py              # Hybrid Redis + LRU/TTL cache
│   │   ├── config.py             # Typed pydantic-settings config
│   │   ├── main.py               # FastAPI lifespan, middleware & probes
│   │   ├── scheduler.py          # DB-leased APScheduler (IST)
│   │   └── worker.py             # Standalone background worker
│   ├── tests/                    # Backend pytest suite
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── public/                   # PWA manifest, Service Worker, logo & icons
│   ├── src/
│   │   ├── app/                  # Router & idle chunk prefetching
│   │   ├── components/           # Editorial UI primitives, nav, drawers & brand mark
│   │   ├── features/             # Dashboard, Calendar, Festivals, News, Jobs, Weather, Utilities
│   │   ├── hooks/                # Language, Theme, Locality, Notifications & cached API hooks
│   │   ├── locales/              # English & Odia translation dictionaries
│   │   ├── services/             # REST client, SWR cache & IndexedDB cache
│   │   └── types/                # Shared TypeScript API contracts
│   ├── vercel.json
│   └── package.json
├── .github/workflows/ci.yml      # Automated backend & frontend CI
├── docker-compose.yml            # Full 5-container production-like stack
├── render.yaml                   # Render Blueprint spec
└── DEPLOYMENT.md                 # Cloud deployment guide
```

---

## Quick Start

### Option A — Local Dev (SQLite + In-Memory Cache)

**1. Backend**
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
.\.venv\Scripts\alembic.exe upgrade head
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

**2. Frontend**
```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** · Swagger Docs: **http://127.0.0.1:8000/docs**

### Option B — Full Stack with Docker Compose

Runs `postgres`, `redis`, `api` (Uvicorn + migrations), `worker` (dedicated APScheduler), and `web` (Nginx):

```powershell
docker compose up --build
```

Open **http://localhost:3000** · API: **http://localhost:8000**

---

## Quality & Testing

```powershell
# Backend tests
cd backend
.\.venv\Scripts\python.exe -m pytest -v

# Frontend unit tests & production build
cd frontend
npm test
npm run build
```

---

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the complete free-tier deployment walkthrough using **Neon PostgreSQL**, **Upstash Redis**, **Render (Docker)**, **Vercel**, and **UptimeRobot**.

---

## Data Attribution & Responsible Use

- **News & Jobs Feeds:** Short plain-text excerpts only, always attributed with outbound links back to original publishers and official recruitment boards. Always verify eligibility, fees, and deadlines directly on the issuing authority's portal before applying.
- **Weather:** Forecasts powered by [Open-Meteo](https://open-meteo.com/) with automatic fallback to [MET Norway](https://api.met.no/).
- **Imagery:** Curated public-domain and Creative Commons photography with attribution metadata — zero copyrighted publisher photo hotlinking.

<div align="center">
  <br/>
  <sub>Built for Odisha · <strong>OdiaPulse (ଓଡ଼ିଆ ପଲ୍ସ)</strong></sub>
</div>
