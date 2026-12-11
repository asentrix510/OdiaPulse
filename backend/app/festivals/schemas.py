"""Pydantic response schemas for Festivals & Cultural Observances endpoints."""

from __future__ import annotations

from datetime import date
from typing import List, Optional

from pydantic import BaseModel

from app.calendar.models.schemas import TithiWindow
from app.common import BilingualText


class FestivalUpcomingDateItem(BaseModel):
    """One upcoming date occurrence of a festival with countdown and Tithi timing window."""

    event_date: date
    end_date: Optional[date] = None
    odia_month: str = ""
    tithi: str = ""
    days_remaining: int
    tithi_window: Optional[TithiWindow] = None


class FestivalListItem(BaseModel):
    """Compact festival card item."""

    slug: str
    name: BilingualText
    category: str
    duration_days: int
    is_major: bool
    is_government_holiday: bool
    short_summary: BilingualText
    next_date: Optional[date] = None
    days_remaining: Optional[int] = None
    next_tithi_window: Optional[TithiWindow] = None


class FestivalListResponse(BaseModel):
    """List of festivals and lunar observances."""

    total: int
    items: List[FestivalListItem]


class FestivalDetailResponse(BaseModel):
    """Comprehensive bilingual festival detail payload."""

    slug: str
    name: BilingualText
    category: str
    duration_days: int
    is_major: bool
    is_government_holiday: bool
    short_summary: BilingualText
    significance: BilingualText
    history: BilingualText
    customs: dict
    rituals: dict
    traditional_food: dict
    regional_variations: BilingualText
    related_festivals: List[FestivalListItem] = []
    upcoming_dates: List[FestivalUpcomingDateItem] = []


class UpcomingObservanceItem(BaseModel):
    """Upcoming festival or lunar observance with countdown and Tithi window."""

    slug: str
    name: BilingualText
    category: str
    event_date: date
    end_date: Optional[date] = None
    days_remaining: int
    is_major: bool
    short_summary: BilingualText
    odia_month: Optional[str] = None
    tithi: Optional[str] = None
    tithi_window: Optional[TithiWindow] = None


class UpcomingObservancesResponse(BaseModel):
    """Chronological list of upcoming festivals and observances."""

    from_date: date
    days_ahead: int
    items: List[UpcomingObservanceItem]
