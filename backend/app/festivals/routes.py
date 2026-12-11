"""FastAPI routes for Odia Festivals & Cultural Observances."""

from __future__ import annotations

from datetime import date, datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.calendar.engine.astronomy import IST
from app.database.session import get_db
from app.festivals.schemas import (
    FestivalDetailResponse,
    FestivalListResponse,
    UpcomingObservancesResponse,
)
from app.festivals.services import (
    get_festival_detail,
    get_upcoming_observances,
    list_festivals,
)

router = APIRouter(prefix="/festivals", tags=["Festivals & Cultural Observances"])


@router.get("", response_model=FestivalListResponse)
async def get_festivals(
    category: Optional[str] = Query(
        default=None,
        description="Filter: major_festival, lunar_observance, regional_temple, cultural_day",
    ),
    region: Optional[str] = Query(default=None, description="Odisha region filter"),
    q: Optional[str] = Query(default=None, description="Search in English or Odia"),
    db: AsyncSession = Depends(get_db),
) -> FestivalListResponse:
    """List curated Odia festivals and observances."""
    items = await list_festivals(db, category=category, region=region, q=q)
    return FestivalListResponse(total=len(items), items=items)


# Declared before `/{slug}` so "upcoming" is never captured as a festival slug
@router.get("/upcoming", response_model=UpcomingObservancesResponse)
async def get_upcoming(
    from_date: Optional[date] = Query(default=None, description="Start date (defaults to today IST)"),
    days: int = Query(default=30, ge=1, le=180, description="Lookahead window in days"),
    include_lunar: bool = Query(default=True, description="Include Purnima, Amavasya, Ekadashi, Pradosha"),
    db: AsyncSession = Depends(get_db),
) -> UpcomingObservancesResponse:
    """Get chronological upcoming festivals and lunar observances with countdowns & Tithi windows."""
    start = from_date or datetime.now(IST).date()
    items = await get_upcoming_observances(
        db, from_date=start, days_ahead=days, include_lunar=include_lunar
    )
    return UpcomingObservancesResponse(from_date=start, days_ahead=days, items=items)


@router.get("/{slug}", response_model=FestivalDetailResponse)
async def get_festival_by_slug(
    slug: str,
    db: AsyncSession = Depends(get_db),
) -> FestivalDetailResponse:
    """Get comprehensive bilingual details for a single festival or observance."""
    detail = await get_festival_detail(db, slug)
    if detail is None:
        raise HTTPException(status_code=404, detail=f"Festival '{slug}' not found")
    return detail
