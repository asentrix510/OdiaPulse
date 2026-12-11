# OdiaPulse — Product Requirements Document (PRD)

**Version:** 1.0  
**Status:** Initial Product Definition  
**Platform:** Web Application (PWA-ready)  
**Initial Region:** Odisha, India  
**Languages:** Odia and English  
**Product Category:** Regional Cultural & Daily Information Platform

---

# 1. Product Overview

## 1.1 Product Name

**OdiaPulse**

**Tagline:** Your everyday connection to Odisha.

## 1.2 Product Vision

OdiaPulse is a bilingual, culture-first daily information platform designed primarily for women in Odisha.

It brings together the traditional Odia Panjika, festivals, religious observances, local news, weather, cultural knowledge and everyday regional information into one cohesive web application.

The product takes inspiration from Mornix – Daily Nepal, adapting the concept of an all-in-one regional daily companion to Odisha's culture, traditions and information needs.

The objective is to create an application that users naturally return to every day.

## 1.3 Core Philosophy

OdiaPulse should be:

- Culture-first, not news-first.
- Minimal and elegant, not visually cluttered.
- Informative without overwhelming users.
- Bilingual, supporting Odia and English.
- Personalized through locality and date-based information.
- Accessible without registration or authentication.
- Reliable and lightweight, even on slower internet connections.

---

# 2. Target Audience

## Primary Audience

Women across Odisha who want convenient access to:

- Odia calendar and Panjika.
- Religious dates and observances.
- Festival reminders.
- Cultural information and traditions.
- Weather and local updates.
- Regional news and announcements.

## Secondary Audience

- Students interested in Odia culture.
- Working professionals.
- Homemakers.
- People living outside Odisha who want to stay connected to Odia traditions.
- Anyone interested in Odisha's cultural heritage.

## User Experience Considerations

- Simple navigation with minimal learning curve.
- Readable Odia typography.
- Mobile-friendly layouts.
- Clear explanations instead of complicated religious terminology.
- No unnecessary registration or onboarding.
- Accessible language switching.

The design should not rely on stereotypical gendered visual elements.

---

# 3. Product Scope

The application will consist of six primary modules.

1. Odia Panjika & Calendar.
2. Festivals & Cultural Observances.
3. Daily Briefing.
4. Odisha News.
5. Weather & Environmental Information.
6. Odisha Utility Hub.

An AI assistant is explicitly excluded from the initial release to avoid recurring inference costs.

---

# 4. Functional Requirements

## 4.1 Odia Panjika & Calendar

**Priority: P0 — Core Feature**

The Odia calendar will be the central feature and primary identity of OdiaPulse.

### Calendar Navigation

- Complete annual calendar.
- Monthly calendar view.
- Daily detailed Panjika view.
- Previous and next month navigation.
- Direct date selection.
- Jump to today's date.
- Gregorian and Odia date representation.
- Interactive page-turning animation.

### Page-Turning Experience

The calendar should provide two complementary experiences:

**Monthly View**
- Traditional calendar grid.
- Odia dates and Gregorian dates.
- Festival and observance markers.
- Important tithi indicators.
- Easy month navigation.

**Daily View**
- Individual daily calendar pages.
- Smooth page-curl animation.
- Swipe and click navigation.
- Detailed Panjika information.
- Previous and upcoming day navigation.

The animation must remain lightweight and must never interfere with usability.

### Daily Panjika Information

Each date should provide:

| Information | Description |
|---|---|
| Odia date | Day, month and year |
| Gregorian date | Standard calendar date |
| Tithi | Current lunar day |
| Nakshatra | Lunar mansion |
| Yoga | Panchanga element |
| Karana | Panchanga element |
| Sunrise | Local sunrise |
| Sunset | Local sunset |
| Moonrise | Where reliable data is available |
| Moonset | Where reliable data is available |
| Significance | Simplified explanation |

Where a tithi changes during a day—or spans across two calendar dates (for example, beginning at `04:00 IST` on August 18 and ending at `12:09 IST` on August 19)—the application must display both the full multi-day IST tithi timing window and any intra-day transition times rather than presenting a tithi as lasting solely for a single date.

### Calendar Accuracy

Calendar calculations must follow verified Odia Panjika reference data (explicitly supporting **2026 and 2027** Odisha Panjika & Odisha Government holiday schedules, including Adhika Masa shifts and evening-starting observances) and the selected applicable tradition.

The application must not assume that generic Hindu calendar calculations always match Odisha's regional observances.

---

## 4.2 Festivals & Cultural Observances

**Priority: P0 — Core Feature**

The application must maintain a comprehensive database of important Odia festivals and religious observances.

### Important Categories

**Major Odia Festivals**
- Rath Yatra.
- Raja Parba.
- Nuakhai.
- Durga Puja.
- Kumar Purnima.
- Makar Sankranti.
- Pana Sankranti.
- Boita Bandana.
- Prathamastami.
- Kartika Purnima.

**Lunar Observances**
- Purnima.
- Amavasya.
- Ekadashi.
- Pradosha.
- Chaturthi.
- Masika Shivaratri.

**Additional Information**
- Regional temple festivals.
- Local fairs and celebrations.
- Government holidays.
- Important cultural days.

### Festival Detail Pages

Each festival or observance should contain:

- Name in Odia.
- Name in English.
- Date, duration, and exact Tithi timing window (start date/time to end date/time in IST).
- Cultural and religious significance.
- Historical background, where established.
- Traditional customs.
- Common rituals and practices.
- Traditional food associated with the occasion.
- Regional variations.
- Related festivals and observances.

### Simplified Explanations

Every major observance should have explanations in both languages.

Example:

**ପୂର୍ଣ୍ଣିମା — Purnima**

Odia: ପୂର୍ଣ୍ଣିମା ହେଉଛି ଚନ୍ଦ୍ରମାସର ଶୁକ୍ଳ ପକ୍ଷର ଶେଷ ତିଥି।

English: Purnima is the final lunar day of the waxing fortnight, when the moon appears full.

Explanations should be curated and verified rather than generated through paid AI APIs.

---

## 4.3 Smart Festival & Tithi Notifications

**Priority: P0 — Core Feature**

One of the signature features of OdiaPulse.

The notification experience should take inspiration from Duolingo's friendly and engaging reminder system.

### Notification Categories

1. Tomorrow's festivals.
2. Tomorrow's tithi.
3. Purnima reminders.
4. Amavasya reminders.
5. Ekadashi reminders.
6. Important fasting observances.
7. Festival countdowns.
8. Festival-day greetings.
9. Special regional events.

### Example Notifications

**ଆସନ୍ତାକାଲି ପୂର୍ଣ୍ଣିମା!**

Tomorrow is Purnima! Discover its significance and the traditional observances associated with it.

**କାଲି ଏକାଦଶୀ!**

Tomorrow is Ekadashi. Learn about its significance and common fasting traditions.

**ରଜ ପର୍ବ ଆସୁଛି!**

Raja Parba is approaching! Discover its traditions, food and celebrations.

### Notification Requirements

- Browser push notifications.
- Progressive Web App support.
- Service worker integration.
- User-controlled notification preferences.
- Local notification scheduling.
- Duplicate notification prevention.
- Appropriate notification timing.
- Respect browser permissions.

Notifications must be optional.

Users should be able to select which observances they want reminders for.

---

## 4.4 Daily Briefing

**Priority: P0**

The homepage should function as a personalized daily information dashboard.

The briefing should automatically aggregate information based on date and selected locality.

### Homepage Information Hierarchy

1. Greeting and current date.
2. Today's Odia Panjika.
3. Upcoming festival or observance.
4. Local weather.
5. Odisha headlines.
6. Daily cultural highlight.
7. Important upcoming events.

### Personalization

The briefing should account for:

- Selected district or locality.
- Current Gregorian date.
- Relevant Odia calendar date.
- Upcoming observances.
- Available local news.
- Current weather conditions.

### AI-Free Implementation

Daily briefings should be generated using predefined templates and backend aggregation.

No paid LLM inference should be required.

---

## 4.5 Odisha News

**Priority: P1**

A regional news aggregation module.

### Categories

- Odisha news.
- National news.
- District-specific news.
- Education.
- Government announcements.
- Culture and entertainment.
- Agriculture.
- Community events.

### Features

- News aggregation from permitted sources.
- Category filtering.
- Publication timestamps.
- Source attribution.
- Article links.
- Duplicate detection.
- Search and browsing.
- Odia and English content where available.

AI-based summarization is excluded from V1.

---

## 4.6 Weather & Environmental Information

**Priority: P1**

Weather information based on the user's selected locality.

### Features

- Current weather.
- Hourly forecast.
- Seven-day forecast.
- Temperature.
- Rain probability.
- Humidity.
- Wind speed.
- Sunrise and sunset.
- Air quality where supported.
- Heatwave alerts.
- Cyclone alerts.
- Heavy rainfall alerts.

Weather information must come from reliable external data providers.

Important disaster warnings should be clearly distinguished from ordinary weather forecasts.

---

## 4.7 Odisha Utility Hub

**Priority: P2**

Additional regional information.

Potential features:

- Gold and silver prices.
- Fuel prices.
- Currency exchange rates.
- Government schemes.
- Agricultural information.
- Mandi prices.
- Public announcements.

These features should be added only when reliable data sources are available.

---

# 5. User Experience & Interface Requirements

## 5.1 Visual Identity

The frontend should be minimal, elegant, modern and culturally connected to Odisha.

### Proposed Colour Palette

| Purpose | Colour |
|---|---|
| Primary background | Warm Ivory |
| Primary accent | Forest Green |
| Secondary accent | Muted Terracotta |
| Highlight | Soft Saffron |
| Text | Deep Charcoal |
| Secondary text | Muted Grey |

Avoid excessive decorative elements, unnecessary gradients and cluttered cards.

## 5.2 Typography

- Proper Odia Unicode support.
- Readable Odia font family.
- Consistent English typography.
- Appropriate line heights.
- Consistent text hierarchy.
- No broken glyphs or rendering issues.

## 5.3 Bilingual Experience

Both Odia and English must be supported.

Users should be able to switch languages without losing their current navigation state.

Cultural explanations and major calendar information should be available in both languages.

## 5.4 Seamless Navigation

- Consistent navigation patterns.
- Minimal number of clicks.
- Smooth page transitions.
- Persistent language preference.
- Persistent locality preference.
- Responsive layouts.
- Accessible interactive elements.
- Clear loading and error states.

## 5.5 Animation Guidelines

Animations should improve the experience rather than become distractions.

Use:
- Smooth page transitions.
- Calendar page-turning effects.
- Subtle hover interactions.
- Lightweight micro-interactions.
- Appropriate loading transitions.

Respect reduced-motion preferences.

---

# 6. Technical Architecture

## Frontend

- React.
- TypeScript.
- Tailwind CSS v4.
- React Router.
- Motion for animations.
- PWA support.
- IndexedDB for offline calendar data.

## Backend

- Python.
- FastAPI.
- REST APIs.
- Scheduled background jobs.

## Database

- PostgreSQL.

Potential Redis integration for caching and background processing when needed.

## External Integrations

- Weather API.
- Reliable Odia Panjika data source.
- News RSS feeds and permitted news sources.
- Government and disaster information sources.
- OpenStreetMap for geographical information.

## Proposed Backend Structure

```text
backend/
├── app/
│   ├── calendar/
│   │   ├── engine/
│   │   ├── services/
│   │   ├── models/
│   │   └── routes/
│   ├── festivals/
│   ├── notifications/
│   ├── weather/
│   ├── news/
│   ├── utilities/
│   ├── location/
│   ├── database/
│   └── main.py
├── tests/
└── requirements.txt
```

## Proposed Frontend Structure

```text
frontend/
├── src/
│   ├── app/
│   ├── components/
│   │   ├── common/
│   │   ├── layout/
│   │   └── ui/
│   ├── features/
│   │   ├── dashboard/
│   │   ├── calendar/
│   │   ├── festivals/
│   │   ├── news/
│   │   ├── weather/
│   │   └── utilities/
│   ├── hooks/
│   ├── services/
│   ├── locales/
│   │   ├── od/
│   │   └── en/
│   └── index.css
```

---

# 7. Authentication & User Data

Authentication is explicitly excluded from the initial version.

There will be:

- No login.
- No registration.
- No password management.
- No user accounts.
- No JWT authentication.

Local preferences will be stored on the device.

These may include:

- Preferred language.
- Selected locality.
- Notification preferences.
- Theme preference.

Browser geolocation must require user permission.

Users must also be able to select their locality manually.

---

# 8. AI & Operating Cost Strategy

AI is excluded from V1.

The product must not depend on paid LLM APIs.

Intelligent functionality should initially use:

- Rule-based data aggregation.
- Predefined templates.
- Curated cultural information.
- Keyword-based categorization.
- Date-based event scheduling.
- Location-based filtering.

The architecture should allow optional AI integration in the future without requiring major application restructuring.

---

# 9. Performance & Reliability Requirements

The application should prioritize:

- Fast initial page loading.
- Responsive interactions.
- Lightweight animations.
- Efficient API usage.
- Caching of frequently accessed data.
- Offline access to cached calendar information.
- Graceful handling of external API failures.
- Mobile browser compatibility.

Suggested initial engineering targets:

| Metric | Target |
|---|---|
| Cached dashboard response | Under 2 seconds |
| Calendar navigation | Near-instant |
| Lighthouse performance | 90+ target |
| External API availability | Graceful fallback |
| Calendar offline access | Supported |
| Language switching | No full-page reload |

These are targets to validate, not existing performance claims.

---

# 10. MVP Development Roadmap (Phase-Wise Learning & Build Plan)

Development follows an incremental, learn-as-you-build approach across **Backend Phases (B1–B7)** followed by **Frontend Phases (F1–F6)**. Each step introduces one focused concept, validates it, and maps to small, descriptive Git commits (~100 commits total across the full project).

## Part A — Backend Roadmap (Python + FastAPI)

### Phase B1 — Foundation, Config & FastAPI Core (~5 commits)
*Goal: Understand FastAPI project layout, Pydantic settings, health checks, and CORS.*
1. Virtual environment, `requirements.txt`, `.env.example`, and `pyproject.toml`.
2. `app/config.py` (typed settings via `pydantic-settings`).
3. `app/common.py` (shared `BilingualText` and `HealthResponse` schemas) & `app/cache.py` (in-memory TTL cache).
4. Minimal `app/main.py` with `/`, `/api/v1/health`, and CORS middleware.
5. Initial API test for `/api/v1/health`.

### Phase B2 — Database Layer & Odisha Locations (~6 commits)
*Goal: Learn async SQLAlchemy 2.0, ORM modeling, Haversine distance, and OpenStreetMap reverse geocoding.*
1. `app/database/session.py` (async engine, session factory, `get_db` dependency, `init_db`).
2. `app/database/models.py` (ORM models for festivals, occurrences, news, push subscriptions, and notification logs).
3. `app/location/data.py` (all 30 Odisha districts with Odia/English names, coordinates, regions, and city aliases).
4. `app/location/schemas.py` & `app/location/services.py` (district search, Haversine nearest match, OSM Nominatim integration).
5. `app/location/routes.py` (`/locations/districts`, `/locations/districts/{slug}`, `/locations/resolve`).
6. Location endpoint tests.

### Phase B3 — Odia Panjika & Calendar Engine (~8 commits)
*Goal: Learn astronomical solar/lunar calculations, sidereal Lahiri ayanamsa, Purnimanta vs Sauramana months, and transition root-finding.*
1. `app/calendar/engine/constants.py` (30 Tithis, 27 Nakshatras, 27 Yogas, 11 Karanas, Odia months, Varas, Odia digits, and curated Tithi meanings).
2. `app/calendar/engine/astronomy.py` — Part 1: Julian Day, Lahiri Ayanamsa, solar & lunar longitudes.
3. `app/calendar/engine/astronomy.py` — Part 2: Sunrise/sunset, moonrise/moonset, and bisection transition solver.
4. `app/calendar/engine/reference_data.py` (verified 2025–2027 Odisha Panjika & 2027 Govt holiday festival anchors).
5. `app/calendar/engine/odia_panjika.py` (Sauramana solar month, Purnimanta lunar month + Adhika Masa detection, multi-day `TithiWindow` helper, Odia Sal/Shaka, daily significance).
6. `app/calendar/models/schemas.py` (daily, monthly, annual, and `TithiWindow` response schemas).
7. `app/calendar/services/calendar_service.py` & `app/calendar/routes/calendar_routes.py` (`/calendar/today`, `/day/{date}`, `/month/{y}/{m}`, `/year/{y}`).
8. Panjika engine unit tests & 2026–2027 calendar API tests.

### Phase B4 — Festivals & Cultural Observances (~5 commits)
*Goal: Learn database seeding (idempotent upserts), relational queries, date countdowns, and festival Tithi timing windows.*
1. `app/festivals/seed_data.py` (curated bilingual Odia festivals & lunar observances).
2. `app/festivals/schemas.py` (list, detail, and upcoming observance schemas including `tithi_window`).
3. `app/festivals/services.py` (idempotent DB seeder, search/region filters, dynamic lunar observance lookahead with multi-day IST tithi windows).
4. `app/festivals/routes.py` (`/festivals`, `/festivals/upcoming`, `/festivals/{slug}`).
5. Festival API tests.

### Phase B5 — Weather & Odisha News Aggregation (~6 commits)
*Goal: Learn async external API clients (`httpx`), RSS parsing (`feedparser`), keyword categorization, and deduplication.*
1. `app/weather/schemas.py` & WMO weather code bilingual mappings.
2. `app/weather/services.py` & `routes.py` (Open-Meteo Forecast + Air Quality, Odisha heatwave/cyclone/rain alerts, fallback).
3. `app/news/feeds.py` & `schemas.py` (permitted RSS registry, keyword categorizer, district detector).
4. `app/news/services.py` (async feed fetching, HTML cleaning, URL/title-hash deduplication, fallback seeding).
5. `app/news/routes.py` (`/news`, `/news/refresh`) & news tests.
6. Weather/News resilience tests.

### Phase B6 — Smart Notifications & Odisha Utility Hub (~6 commits)
*Goal: Learn anonymous Web Push (VAPID), template-driven reminders, duplicate-send prevention, and utility endpoints.*
1. `app/notifications/schemas.py` & `templates.py` (Duolingo-style bilingual reminder templates).
2. `app/notifications/vapid_gen.py` & `services.py` (subscription storage, reminder window generator, dedupe log).
3. `app/notifications/routes.py` (`/notifications/*` endpoints) & notification flow tests.
4. `app/utilities/schemas.py` & `services.py` (Frankfurter/ECB INR currency rates, Odisha schemes, helplines).
5. `app/utilities/routes.py` (`/utilities/*` endpoints).
6. Utility Hub tests.

### Phase B7 — Daily Briefing & Background Scheduler (~4 commits)
*Goal: Learn multi-module dashboard aggregation, FastAPI `lifespan`, and `APScheduler` background jobs.*
1. `app/briefing/highlights.py` & `schemas.py` (curated daily cultural highlights).
2. `app/briefing/services.py` & `routes.py` (`/briefing/today` aggregating Panjika, weather, festivals, headlines, and cultural highlight).
3. `app/scheduler.py` & wiring full `lifespan` in `app/main.py`.
4. Full end-to-end backend test pass & backend README.

---

## Part B — Frontend Roadmap (React + TypeScript + Tailwind v4 + PWA)

### Phase F1 — Foundation & Design System
- Initialize Vite + React + TypeScript + Tailwind CSS v4.
- Configure Warm Ivory / Forest Green / Muted Terracotta / Soft Saffron theme tokens and Odia/English typography (`Noto Sans Oriya` + Latin font).
- Implement bilingual i18n infrastructure (`od` / `en` switching without reload), persistent locality & preference hooks, and responsive shell layout.

### Phase F2 — Odia Calendar & Page-Turning Experience
- Typed API client & IndexedDB offline calendar cache.
- Monthly traditional calendar grid with Odia dates, tithi indicators, and festival markers.
- Daily Panjika page view with Motion page-curl/turn transitions, swipe/click navigation, and tithi transition timelines.
- Annual calendar overview.

### Phase F3 — Festivals & Smart Notifications
- Festival explorer with category/region filters and bilingual festival detail pages.
- Upcoming countdown cards.
- Notification preferences drawer, PWA service worker, and Web Push / local reminder scheduling.

### Phase F4 — Daily Briefing Dashboard
- Personalized homepage hierarchy: greeting, today's Panjika, upcoming observance, local weather, Odisha headlines, daily cultural highlight, and upcoming events.

### Phase F5 — News, Weather & Utility Hub
- Odisha News reader with category chips, district filtering, and search.
- Weather & disaster alert views (current, 24h hourly, 7-day forecast, AQI).
- Odisha Utility Hub (INR currency rates, Odisha govt schemes, emergency helplines).

### Phase F6 — Polish, Offline PWA & Release
- Full PWA manifest, icons, service worker caching, reduced-motion support, accessibility & Lighthouse checks, and production build verification.

---

# 11. Success Metrics

OdiaPulse should be measured through actual usage and reliability.

| Metric | What it measures |
|---|---|
| Daily active users | Daily engagement |
| Returning users | Product retention |
| Calendar interactions | Calendar usefulness |
| Festival reminder engagement | Notification effectiveness |
| Notification opt-in rate | Interest in reminders |
| Daily briefing visits | Homepage usefulness |
| News freshness | Aggregation performance |
| Calendar accuracy | Reliability of Panjika data |
| Page load performance | User experience |

Analytics should respect user privacy and avoid collecting unnecessary personal information.

---

# 12. Out of Scope for V1

The following are deliberately excluded:

- AI chatbot.
- Paid AI API integrations.
- Authentication and user accounts.
- Social networking.
- Community posting.
- Android and iOS native applications.
- Other Indian regional calendars.
- Complex personalized recommendation engines.

---

# 13. Future Possibilities

After establishing a reliable Odisha-focused platform:

- AI-powered cultural assistant.
- Voice-based Odia interaction.
- Additional regional languages.
- Community-submitted events.
- Temple information and schedules.
- More advanced regional intelligence.
- Native mobile applications.

---

# 14. Product Definition of Done

OdiaPulse V1 will be considered ready for release when:

1. Users can browse a complete, verified Odia calendar.
2. Monthly and daily calendar views work correctly.
3. Page-turning animations operate smoothly.
4. Important festivals and lunar observances are represented accurately.
5. Major cultural explanations are available in Odia and English.
6. Users can receive optional festival and tithi reminders.
7. The dashboard displays relevant daily information.
8. Weather and news integrations work reliably.
9. The application works without authentication.
10. The frontend is responsive, accessible and performant.

---

# Final Product Positioning

**OdiaPulse — Your everyday connection to Odisha.**

A modern, minimal and bilingual regional companion that brings Odia traditions, Panjika, festivals, local information and everyday updates together.

The Odia calendar is the heart of the product.

The daily briefing creates the habit.

The cultural experience creates the identity.

The seamless user experience brings people back.
