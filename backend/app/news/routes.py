"""Odisha News API routes."""

from __future__ import annotations

import hmac
from typing import Optional

from fastapi import APIRouter, Depends, Header, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.database.session import get_db
from app.news.schemas import NewsListResponse
from app.news.services import get_news_categories, query_news, refresh_news_feeds

router = APIRouter(prefix="/news", tags=["Odisha News"])


def _require_admin_key(
    x_admin_key: Optional[str] = Header(default=None, alias="X-Admin-Key"),
) -> None:
    """Require X-Admin-Key when ADMIN_API_KEY is configured (or always in production)."""
    settings = get_settings()
    if settings.admin_api_key:
        if not x_admin_key or not hmac.compare_digest(x_admin_key, settings.admin_api_key):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or missing X-Admin-Key",
            )
    elif settings.environment == "production":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Manual refresh is disabled without ADMIN_API_KEY in production",
        )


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


@router.post("/refresh", dependencies=[Depends(_require_admin_key)])
async def trigger_news_refresh(db: AsyncSession = Depends(get_db)) -> dict:
    """Manually trigger an RSS feed refresh (protected by X-Admin-Key when configured)."""
    inserted = await refresh_news_feeds(db)
    return {"status": "ok", "new_articles": inserted}
