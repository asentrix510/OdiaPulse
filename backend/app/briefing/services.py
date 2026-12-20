"""Daily Briefing aggregation service (rule-based templates, zero AI)."""

from __future__ import annotations

import asyncio
from datetime import date, datetime
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession

from app.briefing.highlights import CULTURAL_HIGHLIGHTS
from app.cache import cache
from app.briefing.schemas import (
    BriefingWeatherSummary,
    CulturalHighlightResponse,
    DailyBriefingResponse,
)
from app.calendar.engine.astronomy import IST
from app.calendar.services.calendar_service import get_daily_panjika
from app.common import BilingualText
from app.festivals.services import get_upcoming_observances
from app.location.services import get_district_or_default
from app.media.services import get_cultural_highlight_media
from app.news.services import query_news
from app.weather.services import get_weather_for_district


def _time_greeting(now_ist: datetime, district_en: str, district_od: str) -> BilingualText:
    """Return time-of-day bilingual greeting localized to the user's district."""
    hour = now_ist.hour
    if 4 <= hour < 12:
        return BilingualText(
            en=f"Good Morning, {district_en}",
            od=f"ଶୁଭ ସକାଳ, {district_od}",
        )
    if 12 <= hour < 17:
        return BilingualText(
            en=f"Good Afternoon, {district_en}",
            od=f"ଶୁଭ ଅପରାହ୍ଣ, {district_od}",
        )
    if 17 <= hour < 21:
        return BilingualText(
            en=f"Good Evening, {district_en}",
            od=f"ଶୁଭ ସନ୍ଧ୍ୟା, {district_od}",
        )
    return BilingualText(
        en=f"Good Night, {district_en}",
        od=f"ଶୁଭ ରାତ୍ରି, {district_od}",
    )


def _greeting_period(hour: int) -> int:
    if 4 <= hour < 12:
        return 0
    if 12 <= hour < 17:
        return 1
    if 17 <= hour < 21:
        return 2
    return 3


async def build_daily_briefing(
    db: AsyncSession,
    district_slug: Optional[str] = None,
    target_date: Optional[date] = None,
) -> DailyBriefingResponse:
    """Aggregate today's Panjika, upcoming events, weather, headlines, and cultural highlight."""
    now_ist = datetime.now(IST)
    d = target_date or now_ist.date()
    district = get_district_or_default(district_slug)
    cache_key = f"briefing:{d.isoformat()}:{district.slug}:{_greeting_period(now_ist.hour)}"
    cached = await cache.aget_model(cache_key, DailyBriefingResponse)
    if cached is not None:
        return cached

    day_of_year = d.timetuple().tm_yday
    highlight = CULTURAL_HIGHLIGHTS[day_of_year % len(CULTURAL_HIGHLIGHTS)]

    # Start external weather & exact cultural highlight Wikimedia photo fetches concurrently
    weather_task = asyncio.create_task(get_weather_for_district(district.slug))
    culture_media_task = asyncio.create_task(get_cultural_highlight_media(highlight.title_en))

    panjika = await get_daily_panjika(db, d, district.slug)
    upcoming = await get_upcoming_observances(db, from_date=d, days_ahead=14, include_lunar=True)
    _, headlines = await query_news(db, district=district.slug, page=1, page_size=5)
    weather_full = await weather_task
    try:
        culture_media = await asyncio.wait_for(culture_media_task, timeout=2.0)
    except Exception:
        culture_media_task.cancel()
        culture_media = None

    response = DailyBriefingResponse(
        generated_at=now_ist,
        target_date=d,
        district_slug=district.slug,
        district_name=BilingualText(en=district.name_en, od=district.name_od),
        greeting=_time_greeting(now_ist, district.name_en, district.name_od),
        panjika=panjika,
        next_observance=upcoming[0] if upcoming else None,
        upcoming_events=upcoming[:6],
        weather=BriefingWeatherSummary(
            temperature_c=weather_full.current.temperature_c,
            feels_like_c=weather_full.current.feels_like_c,
            condition=weather_full.current.condition,
            rain_probability=weather_full.current.rain_probability,
            humidity_percent=weather_full.current.humidity_percent,
            is_fallback=weather_full.is_fallback,
            alerts=weather_full.alerts,
        ),
        headlines=headlines,
        cultural_highlight=CulturalHighlightResponse(
            topic=highlight.topic,
            title=BilingualText(en=highlight.title_en, od=highlight.title_od),
            body=BilingualText(en=highlight.body_en, od=highlight.body_od),
            image_url=culture_media.image_url if culture_media else None,
            source_url=culture_media.source_url if culture_media else None,
            attribution=culture_media.attribution if culture_media else None,
        ),
    )
    await cache.aset_model(cache_key, response, ttl_seconds=300)
    return response
