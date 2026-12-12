# OdiaPulse — ଓଡ଼ିଆ ପଲ୍ସ

**Your everyday connection to Odisha.**  
A bilingual (Odia & English), culture-first, AI-free regional daily information platform built with **FastAPI + React + TypeScript + Tailwind CSS v4 + PWA**.

## Modules
- **Odia Panjika & Calendar** (`/calendar`): Monthly grid, animated page-turning Daily Panjika, Annual overview, Sauramana & Purnimanta months, automatic *Adhika Masa*, multi-day IST `TithiWindow`s, intra-day transitions, Sunrise/Sunset/Moonrise/Moonset, and IndexedDB offline caching.
- **Festivals & Cultural Observances** (`/festivals`): 28 curated Odia festivals & lunar observances with verified 2025–2027 dates, countdowns, customs, rituals, traditional foods, and regional variations.
- **Smart Notifications**: Anonymous VAPID Web Push + local reminder previews across 9 customizable categories.
- **Daily Briefing** (`/`): Time-aware bilingual greeting, today's Panjika, upcoming observance, weather & alerts, hyperlocal Odisha headlines, and daily cultural highlights.
- **Odisha News** (`/news`): Hyperlocal district-prioritized RSS news reader across 8 categories.
- **Weather & Alerts** (`/weather`): Locality Open-Meteo forecasts, US AQI, and Odisha heatwave/cyclone/heavy-rainfall alerts.
- **Odisha Utility Hub** (`/utilities`): Emergency helplines, Odisha welfare schemes, INR currency rates, and agricultural portals.

## Quick Start

### 1. Backend
```cmd
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
.\.venv\Scripts\uvicorn.exe app.main:app --reload --host 127.0.0.1 --port 8000
```

### 2. Frontend
```cmd
cd frontend
npm install
npm run dev
```
Open http://localhost:5173 (API docs at http://127.0.0.1:8000/docs).

## Running Tests
- Backend: `cd backend && .\.venv\Scripts\pytest.exe -v`
- Frontend: `cd frontend && npm test && npm run build`

See [prd.md](prd.md) for the complete Product Requirements Document and phase-wise roadmap.
