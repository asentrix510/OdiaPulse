"""Festival & Observance database seeding, query, detail, and countdown services."""

from __future__ import annotations

from datetime import date, datetime, timedelta
from typing import Dict, List, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.cache import cache
from app.calendar.engine.astronomy import IST
from app.calendar.engine.odia_panjika import (
    compute_daily_panjika,
    compute_tithi_window_for_date,
)
from app.calendar.engine.reference_data import VERIFIED_FESTIVAL_OCCURRENCES
from app.calendar.models.schemas import TithiWindow
from app.calendar.services.calendar_service import (
    LUNAR_OBSERVANCE_MAP,
    _to_tithi_window_schema,
)
from app.common import BilingualText
from app.database.models import FestivalORM, FestivalOccurrenceORM
from app.festivals.schemas import (
    FestivalDetailResponse,
    FestivalListItem,
    FestivalUpcomingDateItem,
    UpcomingObservanceItem,
)
from app.festivals.seed_data import FESTIVALS_SEED


async def seed_festivals(db: AsyncSession) -> None:
    """Idempotently upsert curated Odia festivals and verified 2025-2027 dates."""
    existing_fests = {
        f.slug: f for f in (await db.execute(select(FestivalORM))).scalars().all()
    }

    for item in FESTIVALS_SEED:
        slug = item["slug"]
        if slug in existing_fests:
            fest = existing_fests[slug]
            for k, v in item.items():
                setattr(fest, k, v)
        else:
            db.add(FestivalORM(**item))
    await db.flush()

    existing_occ = {
        (o.festival_slug, o.event_date): o
        for o in (await db.execute(select(FestivalOccurrenceORM))).scalars().all()
    }

    for occ in VERIFIED_FESTIVAL_OCCURRENCES:
        key = (occ.festival_slug, occ.event_date)
        if key in existing_occ:
            row = existing_occ[key]
            row.end_date = occ.end_date
            row.odia_month = occ.odia_month
            row.tithi = occ.tithi
            row.notes_en = occ.notes_en
            row.notes_od = occ.notes_od
        else:
            db.add(
                FestivalOccurrenceORM(
                    festival_slug=occ.festival_slug,
                    event_date=occ.event_date,
                    end_date=occ.end_date,
                    year=occ.event_date.year,
                    odia_month=occ.odia_month,
                    tithi=occ.tithi,
                    notes_en=occ.notes_en,
                    notes_od=occ.notes_od,
                )
            )
    await db.commit()
    cache.delete_prefix("festivals:")
    cache.delete_prefix("briefing:")


def _compute_window_schema(
    target_date: date, tithi_hint: Optional[str] = None
) -> Optional[TithiWindow]:
    tw_data = compute_tithi_window_for_date(target_date, expected_tithi_hint=tithi_hint)
    return _to_tithi_window_schema(tw_data)


def _to_list_item(
    fest: FestivalORM,
    next_occ: Optional[FestivalOccurrenceORM],
    today_ist: date,
    include_tithi_window: bool = False,
) -> FestivalListItem:
    next_date = next_occ.event_date if next_occ is not None else None
    days_rem = max(0, (next_date - today_ist).days) if next_date is not None else None
    tw = (
        _compute_window_schema(next_date, next_occ.tithi if next_occ else None)
        if (include_tithi_window and next_date is not None)
        else None
    )
    return FestivalListItem(
        slug=fest.slug,
        name=BilingualText(en=fest.name_en, od=fest.name_od),
        category=fest.category,
        duration_days=fest.duration_days,
        is_major=fest.is_major,
        is_government_holiday=fest.is_government_holiday,
        short_summary=BilingualText(en=fest.short_summary_en, od=fest.short_summary_od),
        next_date=next_date,
        days_remaining=days_rem,
        next_tithi_window=tw,
    )


async def list_festivals(
    db: AsyncSession,
    category: Optional[str] = None,
    region: Optional[str] = None,
    q: Optional[str] = None,
) -> List[FestivalListItem]:
    """List curated Odia festivals and observances with optional filters."""
    today_ist = datetime.now(IST).date()
    cat = category.strip().lower() if category else None
    reg = region.strip().lower() if region else None
    query = q.strip().lower() if q else None
    cache_key = f"festivals:list:{today_ist.isoformat()}:{cat or ''}:{reg or ''}"
    if not query:
        cached = cache.get(cache_key)
        if cached is not None:
            return cached

    stmt = select(FestivalORM).options(selectinload(FestivalORM.occurrences))
    if cat:
        stmt = stmt.where(FestivalORM.category == cat)

    fests = (await db.execute(stmt)).scalars().all()

    items: List[FestivalListItem] = []
    for f in fests:
        if reg and reg != "all" and "all" not in f.regions and reg not in f.regions:
            continue
        if query:
            haystack = " ".join(
                [f.slug, f.name_en, f.name_od, f.short_summary_en, f.short_summary_od]
            ).lower()
            if query not in haystack:
                continue

        future_occs = sorted(
            [o for o in f.occurrences if (o.end_date or o.event_date) >= today_ist],
            key=lambda o: o.event_date,
        )
        next_occ = future_occs[0] if future_occs else None
        items.append(_to_list_item(f, next_occ, today_ist, include_tithi_window=True))

    items.sort(key=lambda x: (x.next_date is None, x.next_date or date.max, x.name.en))
    if not query:
        cache.set(cache_key, items, ttl_seconds=600)
    return items


async def get_festival_detail(
    db: AsyncSession, slug: str
) -> Optional[FestivalDetailResponse]:
    """Return full bilingual festival details with upcoming dates and multi-day Tithi windows."""
    today_ist = datetime.now(IST).date()
    slug_clean = slug.strip().lower()
    cache_key = f"festivals:detail:{today_ist.isoformat()}:{slug_clean}"
    cached = cache.get(cache_key)
    if cached is not None:
        return cached

    stmt = (
        select(FestivalORM)
        .options(selectinload(FestivalORM.occurrences))
        .where(FestivalORM.slug == slug_clean)
    )
    fest = (await db.execute(stmt)).scalar_one_or_none()
    if fest is None:
        return None

    related: List[FestivalListItem] = []
    if fest.related_slugs:
        rel_stmt = (
            select(FestivalORM)
            .options(selectinload(FestivalORM.occurrences))
            .where(FestivalORM.slug.in_(fest.related_slugs))
        )
        rel_fests = (await db.execute(rel_stmt)).scalars().all()
        for rf in rel_fests:
            f_occs = sorted(
                [o for o in rf.occurrences if (o.end_date or o.event_date) >= today_ist],
                key=lambda o: o.event_date,
            )
            related.append(_to_list_item(rf, f_occs[0] if f_occs else None, today_ist))

    upcoming_dates: List[FestivalUpcomingDateItem] = [
        FestivalUpcomingDateItem(
            event_date=o.event_date,
            end_date=o.end_date,
            odia_month=o.odia_month,
            tithi=o.tithi,
            days_remaining=max(0, (o.event_date - today_ist).days),
            tithi_window=_compute_window_schema(o.event_date, o.tithi),
        )
        for o in sorted(fest.occurrences, key=lambda x: x.event_date)
        if (o.end_date or o.event_date) >= today_ist
    ]

    # Dynamically compute next 4 dates for recurring lunar observances (Purnima, Ekadashi, etc.)
    if fest.category == "lunar_observance" and not upcoming_dates:
        target_tithis = [
            idx for idx, (obs_slug, _, _) in LUNAR_OBSERVANCE_MAP.items() if obs_slug == fest.slug
        ]
        seen_windows: set[str] = set()
        for offset in range(0, 140):
            d = today_ist + timedelta(days=offset)
            p = compute_daily_panjika(d, include_moon_and_transitions=False)
            if p.tithi_index in target_tithis:
                tw = _compute_window_schema(d, p.tithi_en)
                if tw and tw.start_ist_iso in seen_windows:
                    continue
                if tw:
                    seen_windows.add(tw.start_ist_iso)
                upcoming_dates.append(
                    FestivalUpcomingDateItem(
                        event_date=d,
                        end_date=None,
                        odia_month=p.odia_lunar_month_en,
                        tithi=f"{p.paksha_en} {p.tithi_en}",
                        days_remaining=offset,
                        tithi_window=tw,
                    )
                )
                if len(upcoming_dates) >= 4:
                    break

    detail = FestivalDetailResponse(
        slug=fest.slug,
        name=BilingualText(en=fest.name_en, od=fest.name_od),
        category=fest.category,
        duration_days=fest.duration_days,
        is_major=fest.is_major,
        is_government_holiday=fest.is_government_holiday,
        short_summary=BilingualText(en=fest.short_summary_en, od=fest.short_summary_od),
        significance=BilingualText(en=fest.significance_en, od=fest.significance_od),
        history=BilingualText(en=fest.history_en, od=fest.history_od),
        customs={"en": fest.customs_en, "od": fest.customs_od},
        rituals={"en": fest.rituals_en, "od": fest.rituals_od},
        traditional_food={"en": fest.traditional_food_en, "od": fest.traditional_food_od},
        regional_variations=BilingualText(
            en=fest.regional_variations_en, od=fest.regional_variations_od
        ),
        related_festivals=related,
        upcoming_dates=upcoming_dates,
    )
    cache.set(cache_key, detail, ttl_seconds=600)
    return detail


async def get_upcoming_observances(
    db: AsyncSession,
    from_date: Optional[date] = None,
    days_ahead: int = 30,
    include_lunar: bool = True,
) -> List[UpcomingObservanceItem]:
    """Merge seeded festivals and dynamic lunar observances with countdowns and Tithi windows."""
    start = from_date or datetime.now(IST).date()
    cache_key = f"festivals:upcoming:{start.isoformat()}:{days_ahead}:{int(include_lunar)}"
    cached = cache.get(cache_key)
    if cached is not None:
        return cached
    end = start + timedelta(days=days_ahead)

    fests_map: Dict[str, FestivalORM] = {
        f.slug: f for f in (await db.execute(select(FestivalORM))).scalars().all()
    }

    occ_stmt = (
        select(FestivalOccurrenceORM)
        .options(selectinload(FestivalOccurrenceORM.festival))
        .where(FestivalOccurrenceORM.event_date <= end)
    )
    occurrences = (await db.execute(occ_stmt)).scalars().all()

    items: List[UpcomingObservanceItem] = []
    seen: set[tuple[str, date]] = set()

    for occ in occurrences:
        occ_end = occ.end_date or occ.event_date
        if occ_end < start or occ.festival is None:
            continue
        f = occ.festival
        items.append(
            UpcomingObservanceItem(
                slug=f.slug,
                name=BilingualText(en=f.name_en, od=f.name_od),
                category=f.category,
                event_date=occ.event_date,
                end_date=occ.end_date,
                days_remaining=max(0, (occ.event_date - start).days),
                is_major=f.is_major,
                short_summary=BilingualText(en=f.short_summary_en, od=f.short_summary_od),
                odia_month=occ.odia_month or None,
                tithi=occ.tithi or None,
                tithi_window=_compute_window_schema(occ.event_date, occ.tithi),
            )
        )
        seen.add((f.slug, occ.event_date))

    if include_lunar:
        seen_lunar_windows: set[tuple[str, str]] = set()
        for offset in range(0, days_ahead + 1):
            d = start + timedelta(days=offset)
            p = compute_daily_panjika(d, include_moon_and_transitions=False)
            entry = LUNAR_OBSERVANCE_MAP.get(p.tithi_index)
            if entry:
                obs_slug, obs_en, obs_od = entry
                if (obs_slug, d) in seen:
                    continue
                tw = _compute_window_schema(d, p.tithi_en)
                if tw and (obs_slug, tw.start_ist_iso) in seen_lunar_windows:
                    continue
                if tw:
                    seen_lunar_windows.add((obs_slug, tw.start_ist_iso))
                fest_obj = fests_map.get(obs_slug)
                summary = (
                    BilingualText(en=fest_obj.short_summary_en, od=fest_obj.short_summary_od)
                    if fest_obj
                    else BilingualText(en=p.significance_en, od=p.significance_od)
                )
                items.append(
                    UpcomingObservanceItem(
                        slug=obs_slug,
                        name=BilingualText(en=obs_en, od=obs_od),
                        category="lunar_observance",
                        event_date=d,
                        end_date=None,
                        days_remaining=offset,
                        is_major=p.tithi_index in (15, 30, 11, 26),
                        short_summary=summary,
                        odia_month=p.odia_lunar_month_en,
                        tithi=f"{p.paksha_en} {p.tithi_en}",
                        tithi_window=tw,
                    )
                )

    items.sort(key=lambda x: (x.event_date, not x.is_major, x.name.en))
    cache.set(cache_key, items, ttl_seconds=600)
    return items
