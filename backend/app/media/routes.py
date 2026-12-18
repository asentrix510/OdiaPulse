"""FastAPI routes for copyright-free Wikimedia Commons photos."""

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Query

from app.media.schemas import (
    DistrictPlacesResponse,
    FestivalMediaResponse,
    MediaAssetResponse,
)
from app.media.services import (
    get_cultural_highlight_media,
    get_district_places,
    get_festival_media_pool,
)

router = APIRouter(prefix="/media", tags=["Odisha Places & Media"])


@router.get("/places", response_model=DistrictPlacesResponse)
async def district_places(
    district: Optional[str] = Query(default=None, description="Odisha district slug"),
) -> DistrictPlacesResponse:
    """Return 10 popular places to visit for the selected district with real Wikimedia photos."""
    return await get_district_places(district)


@router.get("/culture", response_model=MediaAssetResponse)
async def culture_media(
    title: str = Query(..., description="Cultural highlight title in English"),
) -> MediaAssetResponse:
    """Return an exact real Wikimedia Commons photograph for a cultural highlight."""
    return await get_cultural_highlight_media(title)


@router.get("/festivals", response_model=FestivalMediaResponse)
async def festival_media() -> FestivalMediaResponse:
    """Return real copyright-free festival & temple photos from Wikimedia Commons."""
    return await get_festival_media_pool()
