"""Daily Briefing API routes."""

from __future__ import annotations

from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.briefing.schemas import DailyBriefingResponse
from app.briefing.services import build_daily_briefing
from app.database.session import get_db

router = APIRouter(prefix="/briefing", tags=["Daily Briefing"])


@router.get("/today", response_model=DailyBriefingResponse)
async def get_today_briefing(
    district: Optional[str] = Query(default=None, description="Odisha district slug (defaults to Khordha)"),
    target_date: Optional[date] = Query(default=None, description="Optional override date (YYYY-MM-DD)"),
    db: AsyncSession = Depends(get_db),
) -> DailyBriefingResponse:
    """Get AI-free personalized daily briefing for the homepage dashboard."""
    return await build_daily_briefing(db, district_slug=district, target_date=target_date)
