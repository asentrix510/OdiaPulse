"""Pydantic schemas for the Daily Briefing dashboard endpoint."""

from __future__ import annotations

from datetime import date, datetime
from typing import List, Optional

from pydantic import BaseModel

from app.calendar.models.schemas import DailyPanjikaResponse
from app.common import BilingualText
from app.festivals.schemas import UpcomingObservanceItem
from app.news.schemas import NewsArticleResponse
from app.weather.schemas import WeatherAlert


class CulturalHighlightResponse(BaseModel):
    topic: str
    title: BilingualText
    body: BilingualText
    image_url: Optional[str] = None
    source_url: Optional[str] = None
    attribution: Optional[str] = None


class BriefingWeatherSummary(BaseModel):
    temperature_c: float
    feels_like_c: float
    condition: BilingualText
    rain_probability: int
    humidity_percent: int
    is_fallback: bool
    alerts: List[WeatherAlert] = []


class DailyBriefingResponse(BaseModel):
    """Complete homepage Daily Briefing payload combining all core OdiaPulse modules."""

    generated_at: datetime
    target_date: date
    district_slug: str
    district_name: BilingualText
    greeting: BilingualText
    panjika: DailyPanjikaResponse
    next_observance: Optional[UpcomingObservanceItem] = None
    upcoming_events: List[UpcomingObservanceItem] = []
    weather: BriefingWeatherSummary
    headlines: List[NewsArticleResponse] = []
    cultural_highlight: CulturalHighlightResponse
