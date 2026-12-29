"""OdiaPulse Verified Jobs Portal API routes."""

from __future__ import annotations

import hmac
from typing import List, Optional

from fastapi import APIRouter, Depends, Header, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.cache import cache
from app.config import get_settings
from app.database.session import get_db
from app.jobs.schemas import JobListResponse, JobPortalLink
from app.jobs.services import _portal_models, query_jobs, refresh_job_feeds, seed_verified_jobs

router = APIRouter(prefix="/jobs", tags=["Jobs Portal"])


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


@router.get("", response_model=JobListResponse)
async def list_jobs(
    q: Optional[str] = Query(default=None, max_length=120),
    scope: Optional[str] = Query(default=None, pattern="^(all|odisha|all_india)$"),
    employment_type: Optional[str] = Query(default=None, pattern="^(all|govt|private)$"),
    sector: Optional[str] = Query(default=None, max_length=40),
    role: Optional[str] = Query(default=None, max_length=40),
    qualification: Optional[str] = Query(default=None, max_length=40),
    age: Optional[int] = Query(default=None, ge=16, le=65),
    age_relaxation: int = Query(default=0, ge=0, le=15),
    apply_mode: Optional[str] = Query(default=None, pattern="^(online|offline|walk_in)$"),
    district: Optional[str] = Query(default=None, max_length=60),
    closing_soon: bool = Query(default=False),
    verified_only: bool = Query(default=False),
    sort: str = Query(default="relevance", pattern="^(relevance|latest|deadline|vacancies)$"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=50, ge=1, le=120),
    db: AsyncSession = Depends(get_db),
) -> JobListResponse:
    """List verified Odisha & All-India public recruitment notifications with rich filters."""
    norm_scope = None if not scope or scope == "all" else scope
    norm_type = None if not employment_type or employment_type == "all" else employment_type
    cache_key = (
        f"jobs:{norm_scope or 'all'}:{norm_type or 'all'}:{sector or ''}:{role or ''}:{qualification or ''}:"
        f"{age or ''}:{age_relaxation}:{apply_mode or ''}:{district or ''}:"
        f"{int(closing_soon)}:{int(verified_only)}:{sort}:{q or ''}:{page}:{page_size}"
    )
    cached = await cache.aget_model(cache_key, JobListResponse)
    if cached is not None:
        return cached

    result = await query_jobs(
        db,
        q=q,
        scope=norm_scope,
        employment_type=norm_type,
        sector=sector,
        role=role,
        qualification=qualification,
        age=age,
        age_relaxation=age_relaxation,
        apply_mode=apply_mode,
        district=district,
        closing_soon=closing_soon,
        verified_only=verified_only,
        sort=sort,
        page=page,
        page_size=page_size,
    )
    await cache.aset_model(cache_key, result, ttl_seconds=300)
    return result


@router.get("/portals", response_model=List[JobPortalLink])
async def list_job_portals() -> List[JobPortalLink]:
    """Return official Odisha & All-India government/PSU/banking recruitment portals."""
    return _portal_models()


@router.post("/refresh", dependencies=[Depends(_require_admin_key)])
async def trigger_jobs_refresh(db: AsyncSession = Depends(get_db)) -> dict:
    """Re-seed curated verified notices and pull latest public recruitment RSS feeds."""
    seeded = await seed_verified_jobs(db)
    inserted = await refresh_job_feeds(db)
    return {"status": "ok", "curated_added": seeded, "new_feed_jobs": inserted}
