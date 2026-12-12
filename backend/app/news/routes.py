"""Odisha News API routes."""

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import get_db
from app.news.schemas import NewsListResponse
from app.news.services import get_news_categories, query_news, refresh_news_feeds

router = APIRouter(prefix="/news", tags=["Odisha News"])


@router.get("", response_model=NewsListResponse)
async def list_news(
    category: Optional[str] = Query(
        default=None,
        description="Filter: odisha, national, district, education, government, culture, agriculture, community",
    ),
    district: Optional[str] = Query(default=None, description="Odisha district slug"),
    q: Optional[str] = Query(default=None, description="Search keyword"),
    language: Optional[str] = Query(default=None, description="Article language (en/od)"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
) -> NewsListResponse:
    """Browse and search aggregated Odisha & regional news."""
    total, articles = await query_news(
        db,
        category=category,
        district=district,
        q=q,
        language=language,
        page=page,
        page_size=page_size,
    )
    return NewsListResponse(
        total=total,
        page=page,
        page_size=page_size,
        categories=get_news_categories(),
        articles=articles,
    )


@router.post("/refresh")
async def trigger_news_refresh(db: AsyncSession = Depends(get_db)) -> dict:
    """Manually trigger an RSS feed refresh."""
    inserted = await refresh_news_feeds(db)
    return {"status": "ok", "new_articles": inserted}
