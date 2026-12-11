"""Pydantic schemas for Odia Panjika daily, monthly, and annual calendar endpoints."""

from __future__ import annotations

from datetime import date
from typing import List, Optional

from pydantic import BaseModel

from app.common import BilingualText


class TransitionItem(BaseModel):
    """Represents one Panchanga element span within a civil IST day."""

    name: BilingualText
    index: int
    start_ist: str
    end_ist: str


class TithiWindow(BaseModel):
    """Exact multi-day IST timing span for a Tithi or festival."""

    tithi: BilingualText
    start_ist_iso: str
    end_ist_iso: str
    display: BilingualText


class FestivalSummaryRef(BaseModel):
    """Compact festival or lunar observance badge attached to a date."""

    slug: str
    name: BilingualText
    category: str
    is_major: bool
    is_government_holiday: bool = False
    tithi_window: Optional[TithiWindow] = None


class DailyPanjikaResponse(BaseModel):
    """Complete Daily Panjika payload for the daily page-turning view."""

    gregorian_date: date
    district_slug: str
    district_name: BilingualText
    weekday: BilingualText
    odia_date: dict
    odia_sal: int
    odia_sal_od: str
    shaka_year: int
    paksha: BilingualText
    tithi: BilingualText
    tithi_index: int
    tithi_start_ist: str
    tithi_end_ist: str
    tithi_window: Optional[TithiWindow] = None
    tithi_transitions: List[TransitionItem]
    nakshatra: BilingualText
    nakshatra_end_ist: str
    nakshatra_transitions: List[TransitionItem]
    yoga: BilingualText
    yoga_end_ist: str
    karana: BilingualText
    solar_rashi: BilingualText
    moon_rashi: BilingualText
    sunrise_ist: str
    sunset_ist: str
    moonrise_ist: Optional[str]
    moonset_ist: Optional[str]
    is_sankranti: bool
    sankranti_name: Optional[BilingualText] = None
    is_adhika_masa: bool = False
    significance: BilingualText
    tradition: str
    festivals: List[FestivalSummaryRef] = []
    lunar_observances: List[FestivalSummaryRef] = []


class MonthDaySummary(BaseModel):
    """Lightweight cell payload for Monthly Calendar grid rendering."""

    gregorian_date: date
    day: int
    weekday_index: int
    odia_solar_month: BilingualText
    odia_solar_day: int
    odia_solar_day_od: str
    odia_lunar_month: BilingualText
    paksha_key: str
    tithi: BilingualText
    tithi_index: int
    is_purnima: bool
    is_amavasya: bool
    is_ekadashi: bool
    is_sankranti: bool
    festivals: List[FestivalSummaryRef] = []
    lunar_observances: List[FestivalSummaryRef] = []


class MonthlyCalendarResponse(BaseModel):
    """Monthly calendar grid response."""

    year: int
    month: int
    district_slug: str
    district_name: BilingualText
    odia_months_spanned: List[BilingualText]
    odia_sal: int
    days: List[MonthDaySummary]


class AnnualMonthSummary(BaseModel):
    """One Gregorian month summary inside the Annual Calendar view."""

    month: int
    month_name_en: str
    odia_months_spanned: List[BilingualText]
    major_festivals: List[dict]
    purnima_dates: List[date]
    amavasya_dates: List[date]


class AnnualCalendarResponse(BaseModel):
    """Complete 12-month Annual Calendar overview."""

    year: int
    district_slug: str
    odia_sal_range: str
    months: List[AnnualMonthSummary]
