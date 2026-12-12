# OdiaPulse Backend (FastAPI)

Bilingual (Odia & English) REST API powering **OdiaPulse** — an AI-free, culture-first daily companion for Odisha.

## Features
- **Odia Panjika & Calendar (`/api/v1/calendar`)**: Sauramana solar months, Purnimanta lunar months (with automatic *Adhika Masa* detection), Odia Sal/Shaka years, multi-day IST `tithi_window` spans, intra-day transitions, Sunrise/Sunset, Moonrise/Moonset, and verified 2025–2027 Odisha Panjika festival anchors.
- **Festivals & Cultural Observances (`/api/v1/festivals`)**: 28 curated bilingual festivals & recurring lunar observances with countdowns and `tithi_window` timing.
- **Daily Briefing (`/api/v1/briefing/today`)**: Template-based homepage aggregation combining Panjika, weather, upcoming observances, headlines, and cultural highlights.
- **30 Odisha Districts & Location (`/api/v1/locations`)**: Bilingual district catalog + OpenStreetMap Nominatim & Haversine coordinate lookup.
- **Weather & Alerts (`/api/v1/weather`)**: Open-Meteo current, 24h hourly, 7-day forecast, Air Quality Index, and Odisha heatwave/cyclone/heavy-rain alerts.
- **Odisha News (`/api/v1/news`)**: Concurrent RSS aggregation with keyword categorization, district detection, and URL/title-hash deduplication.
- **Smart Notifications (`/api/v1/notifications`)**: Anonymous VAPID Web Push subscriptions, preference toggles, duplicate-send logs, and Service Worker reminder previews.
- **Odisha Utility Hub (`/api/v1/utilities`)**: Live ECB/Frankfurter INR currency rates, Odisha welfare schemes, and emergency helplines.

## Local Setup

```cmd
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
copy .env.example .env
```

### Run Development Server
```cmd
.\.venv\Scripts\uvicorn.exe app.main:app --reload --host 127.0.0.1 --port 8000
```
Interactive docs: http://127.0.0.1:8000/docs

### Generate Optional VAPID Keys (for Web Push)
```cmd
.\.venv\Scripts\python.exe -m app.notifications.vapid_gen
```

### Run Tests
```cmd
.\.venv\Scripts\pytest.exe -v
```
