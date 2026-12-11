"""Calendar API routes (Today, Daily Panjika, Monthly Grid, Annual Overview)."""

from __future__ import annotations

from datetime import date, datetime
from typing import Optional

from fastapi import APIRouter, Depends, Path, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.calendar.engine.astronomy import IST
from app.calendar.models.schemas import (
    AnnualCalendarResponse,
    DailyPanjikaResponse,
    MonthlyCalendarResponse,
)
from app.calendar.services.calendar_service import (
    get_annual_calendar,
    get_daily_panjika,
    get_monthly_calendar,
)
from app.database.session import get_db

router = APIRouter(prefix="/calendar", tags=["Odia Panjika & Calendar"])


@router.get("/today", response_model=DailyPanjikaResponse)
async def get_today_panjika(
    district: Optional[str] = Query(default=None, description="Odisha district slug"),
    db: AsyncSession = Depends(get_db),
) -> DailyPanjikaResponse:
    """Get today's Odia Panjika in IST for the selected district."""
    today_ist = datetime.now(IST).date()
    return await get_daily_panjika(db, today_ist, district)


@router.get("/day/{target_date}", response_model=DailyPanjikaResponse)
async def get_day_panjika(
    target_date: date = Path(..., description="Gregorian date (YYYY-MM-DD)"),
    district: Optional[str] = Query(default=None, description="Odisha district slug"),
    db: AsyncSession = Depends(get_db),
) -> DailyPanjikaResponse:
    """Get detailed Odia Panjika for a specific date."""
    return await get_daily_panjika(db, target_date, district)


@router.get("/month/{year}/{month}", response_model=MonthlyCalendarResponse)
async def get_month_view(
    year: int = Path(..., ge=1950, le=2100),
    month: int = Path(..., ge=1, le=12),
    district: Optional[str] = Query(default=None, description="Odisha district slug"),
    db: AsyncSession = Depends(get_db),
) -> MonthlyCalendarResponse:
    """Get monthly Odia calendar grid."""
    return await get_monthly_calendar(db, year, month, district)


@router.get("/year/{year}", response_model=AnnualCalendarResponse)
async def get_year_view(
    year: int = Path(..., ge=1950, le=2100),
    district: Optional[str] = Query(default=None, description="Odisha district slug"),
    db: AsyncSession = Depends(get_db),
) -> AnnualCalendarResponse:
    """Get complete 12-month annual Odia calendar overview."""
    return await get_annual_calendar(db, year, district)
