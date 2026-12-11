"""Calendar service combining Odia Panjika engine, DB festivals, lunar markers, and TTL cache."""

from __future__ import annotations

import calendar as pycal
from datetime import date, timedelta
from typing import Dict, List, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.cache import cache
from app.calendar.engine.odia_panjika import (
    DailyPanjikaData,
    TithiWindowData,
    compute_daily_panjika,
    compute_tithi_window_for_date,
)
from app.calendar.models.schemas import (
    AnnualCalendarResponse,
    AnnualMonthSummary,
    DailyPanjikaResponse,
    FestivalSummaryRef,
    MonthDaySummary,
    MonthlyCalendarResponse,
    TithiWindow,
    TransitionItem,
)
from app.common import BilingualText
from app.database.models import FestivalOccurrenceORM
from app.location.services import get_district_or_default

# Recurring lunar observances derived directly from sunrise tithi_index
LUNAR_OBSERVANCE_MAP: Dict[int, tuple[str, str, str]] = {
    11: ("ekadashi", "Ekadashi", "ଏକାଦଶୀ"),
    26: ("ekadashi", "Ekadashi", "ଏକାଦଶୀ"),
    13: ("pradosha", "Pradosha Vrata", "ପ୍ରଦୋଷ ବ୍ରତ"),
    28: ("pradosha", "Pradosha Vrata", "ପ୍ରଦୋଷ ବ୍ରତ"),
    15: ("purnima", "Purnima", "ପୂର୍ଣ୍ଣିମା"),
    30: ("amavasya", "Amavasya", "ଅମାବାସ୍ୟା"),
    19: ("chaturthi", "Sankashti Chaturthi", "ସଙ୍କଟୀ ଚତୁର୍ଥୀ"),
    29: ("masika-shivaratri", "Masika Shivaratri", "ମାସିକ ଶିବରାତ୍ରୀ"),
}


def _to_tithi_window_schema(tw: Optional[TithiWindowData]) -> Optional[TithiWindow]:
    if tw is None:
        return None
    return TithiWindow(
        tithi=BilingualText(en=tw.tithi_en, od=tw.tithi_od),
        start_ist_iso=tw.start_ist_iso,
        end_ist_iso=tw.end_ist_iso,
        display=BilingualText(en=tw.display_en, od=tw.display_od),
    )


def derive_lunar_observances(
    tithi_index: int, tithi_window: Optional[TithiWindow] = None
) -> List[FestivalSummaryRef]:
    """Return recurring lunar observance badges for a sunrise tithi index."""
    entry = LUNAR_OBSERVANCE_MAP.get(tithi_index)
    if not entry:
        return []
    slug, name_en, name_od = entry
    return [
        FestivalSummaryRef(
            slug=slug,
            name=BilingualText(en=name_en, od=name_od),
            category="lunar_observance",
            is_major=tithi_index in (15, 30, 11, 26),
            is_government_holiday=False,
            tithi_window=tithi_window,
        )
    ]


async def _fetch_festivals_by_date(
    db: AsyncSession,
    start_date: date,
    end_date: date,
    include_tithi_window: bool = False,
    lat: float = 19.8135,
    lon: float = 85.8312,
) -> Dict[date, List[FestivalSummaryRef]]:
    """Query festival occurrences overlapping [start_date, end_date] grouped by Gregorian date."""
    stmt = (
        select(FestivalOccurrenceORM)
        .options(selectinload(FestivalOccurrenceORM.festival))
        .where(FestivalOccurrenceORM.event_date <= end_date)
    )
    rows = (await db.execute(stmt)).scalars().all()
    grouped: Dict[date, List[FestivalSummaryRef]] = {}

    for occ in rows:
        occ_end = occ.end_date or occ.event_date
        if occ_end < start_date or occ.festival is None:
            continue
        fest = occ.festival
        tw_schema: Optional[TithiWindow] = None
        if include_tithi_window and occ.tithi:
            tw_data = compute_tithi_window_for_date(
                occ.event_date, expected_tithi_hint=occ.tithi, lat=lat, lon=lon
            )
            tw_schema = _to_tithi_window_schema(tw_data)

        cur = max(occ.event_date, start_date)
        limit = min(occ_end, end_date)
        while cur <= limit:
            grouped.setdefault(cur, []).append(
                FestivalSummaryRef(
                    slug=fest.slug,
                    name=BilingualText(en=fest.name_en, od=fest.name_od),
                    category=fest.category,
                    is_major=fest.is_major,
                    is_government_holiday=fest.is_government_holiday,
                    tithi_window=tw_schema,
                )
            )
            cur += timedelta(days=1)
    return grouped


def _to_daily_response(
    data: DailyPanjikaData,
    district_slug: str,
    district_en: str,
    district_od: str,
    festivals: List[FestivalSummaryRef],
) -> DailyPanjikaResponse:
    tw_schema = _to_tithi_window_schema(data.tithi_window)
    return DailyPanjikaResponse(
        gregorian_date=data.gregorian_date,
        district_slug=district_slug,
        district_name=BilingualText(en=district_en, od=district_od),
        weekday=BilingualText(en=data.weekday_en, od=data.weekday_od),
        odia_date={
            "solar_month": {"en": data.odia_solar_month_en, "od": data.odia_solar_month_od},
            "solar_day": data.odia_solar_day,
            "solar_day_od": data.odia_solar_day_od,
            "lunar_month": {"en": data.odia_lunar_month_en, "od": data.odia_lunar_month_od},
            "display_en": f"{data.odia_solar_month_en} {data.odia_solar_day}, {data.odia_sal} Sal",
            "display_od": f"{data.odia_solar_month_od} {data.odia_solar_day_od}, {data.odia_sal_od} ସାଲ",
        },
        odia_sal=data.odia_sal,
        odia_sal_od=data.odia_sal_od,
        shaka_year=data.shaka_year,
        paksha=BilingualText(en=data.paksha_en, od=data.paksha_od),
        tithi=BilingualText(en=data.tithi_en, od=data.tithi_od),
        tithi_index=data.tithi_index,
        tithi_start_ist=data.tithi_start_ist,
        tithi_end_ist=data.tithi_end_ist,
        tithi_window=tw_schema,
        tithi_transitions=[
            TransitionItem(
                name=BilingualText(en=t.name_en, od=t.name_od),
                index=t.index,
                start_ist=t.start_ist,
                end_ist=t.end_ist,
            )
            for t in data.tithi_transitions
        ],
        nakshatra=BilingualText(en=data.nakshatra_en, od=data.nakshatra_od),
        nakshatra_end_ist=data.nakshatra_end_ist,
        nakshatra_transitions=[
            TransitionItem(
                name=BilingualText(en=n.name_en, od=n.name_od),
                index=n.index,
                start_ist=n.start_ist,
                end_ist=n.end_ist,
            )
            for n in data.nakshatra_transitions
        ],
        yoga=BilingualText(en=data.yoga_en, od=data.yoga_od),
        yoga_end_ist=data.yoga_end_ist,
        karana=BilingualText(en=data.karana_en, od=data.karana_od),
        solar_rashi=BilingualText(en=data.solar_rashi_en, od=data.solar_rashi_od),
        moon_rashi=BilingualText(en=data.moon_rashi_en, od=data.moon_rashi_od),
        sunrise_ist=data.sunrise_ist,
        sunset_ist=data.sunset_ist,
        moonrise_ist=data.moonrise_ist,
        moonset_ist=data.moonset_ist,
        is_sankranti=data.is_sankranti,
        sankranti_name=(
            BilingualText(en=data.sankranti_name_en, od=data.sankranti_name_od)
            if data.sankranti_name_en and data.sankranti_name_od
            else None
        ),
        is_adhika_masa=data.is_adhika_masa,
        significance=BilingualText(en=data.significance_en, od=data.significance_od),
        tradition=data.tradition,
        festivals=festivals,
        lunar_observances=derive_lunar_observances(data.tithi_index, tithi_window=tw_schema),
    )


async def get_daily_panjika(
    db: AsyncSession, target_date: date, district_slug: Optional[str] = None
) -> DailyPanjikaResponse:
    """Return full daily Odia Panjika for `target_date` and selected district."""
    district = get_district_or_default(district_slug)
    cache_key = f"panjika:day:{target_date.isoformat()}:{district.slug}"
    cached = cache.get(cache_key)
    if cached is not None:
        return cached

    panjika = compute_daily_panjika(target_date, lat=district.lat, lon=district.lon)
    fests_by_date = await _fetch_festivals_by_date(
        db,
        target_date,
        target_date,
        include_tithi_window=True,
        lat=district.lat,
        lon=district.lon,
    )
    resp = _to_daily_response(
        panjika,
        district_slug=district.slug,
        district_en=district.name_en,
        district_od=district.name_od,
        festivals=fests_by_date.get(target_date, []),
    )
    cache.set(cache_key, resp, ttl_seconds=43200)
    return resp


async def get_monthly_calendar(
    db: AsyncSession, year: int, month: int, district_slug: Optional[str] = None
) -> MonthlyCalendarResponse:
    """Return lightweight monthly calendar grid for `(year, month)`."""
    district = get_district_or_default(district_slug)
    cache_key = f"panjika:month:{year}:{month}:{district.slug}"
    cached = cache.get(cache_key)
    if cached is not None:
        return cached

    _, num_days = pycal.monthrange(year, month)
    start_date = date(year, month, 1)
    end_date = date(year, month, num_days)
    fests_by_date = await _fetch_festivals_by_date(db, start_date, end_date)

    days: List[MonthDaySummary] = []
    seen_odia_months: Dict[str, BilingualText] = {}
    odia_sal = 0

    for day_num in range(1, num_days + 1):
        d = date(year, month, day_num)
        p = compute_daily_panjika(
            d, lat=district.lat, lon=district.lon, include_moon_and_transitions=False
        )
        odia_sal = p.odia_sal
        if p.odia_solar_month_en not in seen_odia_months:
            seen_odia_months[p.odia_solar_month_en] = BilingualText(
                en=p.odia_solar_month_en, od=p.odia_solar_month_od
            )

        days.append(
            MonthDaySummary(
                gregorian_date=d,
                day=day_num,
                weekday_index=d.weekday(),
                odia_solar_month=BilingualText(
                    en=p.odia_solar_month_en, od=p.odia_solar_month_od
                ),
                odia_solar_day=p.odia_solar_day,
                odia_solar_day_od=p.odia_solar_day_od,
                odia_lunar_month=BilingualText(
                    en=p.odia_lunar_month_en, od=p.odia_lunar_month_od
                ),
                paksha_key=p.paksha_key,
                tithi=BilingualText(en=p.tithi_en, od=p.tithi_od),
                tithi_index=p.tithi_index,
                is_purnima=p.tithi_index == 15,
                is_amavasya=p.tithi_index == 30,
                is_ekadashi=p.tithi_index in (11, 26),
                is_sankranti=p.is_sankranti,
                festivals=fests_by_date.get(d, []),
                lunar_observances=derive_lunar_observances(p.tithi_index),
            )
        )

    resp = MonthlyCalendarResponse(
        year=year,
        month=month,
        district_slug=district.slug,
        district_name=BilingualText(en=district.name_en, od=district.name_od),
        odia_months_spanned=list(seen_odia_months.values()),
        odia_sal=odia_sal,
        days=days,
    )
    cache.set(cache_key, resp, ttl_seconds=43200)
    return resp


async def get_annual_calendar(
    db: AsyncSession, year: int, district_slug: Optional[str] = None
) -> AnnualCalendarResponse:
    """Return 12-month annual calendar overview."""
    district = get_district_or_default(district_slug)
    cache_key = f"panjika:year:{year}:{district.slug}"
    cached = cache.get(cache_key)
    if cached is not None:
        return cached

    months: List[AnnualMonthSummary] = []
    sal_values: set[int] = set()

    for m in range(1, 13):
        monthly = await get_monthly_calendar(db, year, m, district.slug)
        sal_values.add(monthly.odia_sal)
        purnimas = [d.gregorian_date for d in monthly.days if d.is_purnima]
        amavasyas = [d.gregorian_date for d in monthly.days if d.is_amavasya]
        fests: List[dict] = []
        seen_slug_date: set[tuple[str, date]] = set()
        for d in monthly.days:
            for f in d.festivals:
                key = (f.slug, d.gregorian_date)
                if key not in seen_slug_date:
                    seen_slug_date.add(key)
                    fests.append(
                        {
                            "date": d.gregorian_date.isoformat(),
                            "slug": f.slug,
                            "name": f.name.model_dump(),
                            "is_major": f.is_major,
                        }
                    )
        months.append(
            AnnualMonthSummary(
                month=m,
                month_name_en=pycal.month_name[m],
                odia_months_spanned=monthly.odia_months_spanned,
                major_festivals=fests,
                purnima_dates=purnimas,
                amavasya_dates=amavasyas,
            )
        )

    sal_sorted = sorted(sal_values)
    sal_range = f"{sal_sorted[0]}" if len(sal_sorted) == 1 else f"{sal_sorted[0]}-{sal_sorted[-1]}"

    resp = AnnualCalendarResponse(
        year=year,
        district_slug=district.slug,
        odia_sal_range=sal_range,
        months=months,
    )
    cache.set(cache_key, resp, ttl_seconds=43200)
    return resp
