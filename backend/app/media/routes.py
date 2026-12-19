"""FastAPI routes for copyright-free photos and safe allow-listed image proxy."""

from __future__ import annotations

from typing import Optional
from urllib.parse import urlparse

import httpx
from fastapi import APIRouter, HTTPException, Query, Response

from app.media.schemas import (
    DistrictPlacesResponse,
    FestivalMediaResponse,
    MediaAssetResponse,
)
from app.media.services import (
    ALLOWED_IMAGE_HOSTS,
    _USER_AGENT,
    get_cultural_highlight_media,
    get_district_places,
    get_festival_media_pool,
)

router = APIRouter(prefix="/media", tags=["Odisha Places & Media"])
_MAX_PROXY_BYTES = 6 * 1024 * 1024


@router.get("/places", response_model=DistrictPlacesResponse)
async def district_places(
    district: Optional[str] = Query(default=None, description="Odisha district slug"),
) -> DistrictPlacesResponse:
    """Return 10 popular places to visit for the selected district with real copyright-free photos."""
    return await get_district_places(district)


@router.get("/culture", response_model=MediaAssetResponse)
async def culture_media(
    title: str = Query(..., description="Cultural highlight title in English"),
) -> MediaAssetResponse:
    """Return an exact real copyright-free photograph for a cultural highlight."""
    return await get_cultural_highlight_media(title)


@router.get("/festivals", response_model=FestivalMediaResponse)
async def festival_media() -> FestivalMediaResponse:
    """Return real copyright-free festival & temple photos."""
    return await get_festival_media_pool()


@router.get("/proxy")
async def proxy_image(
    url: str = Query(..., description="HTTPS image URL from an allow-listed media host"),
) -> Response:
    """Safely proxy allow-listed Wikimedia/CC images with compliant User-Agent to prevent 403 hotlink blocks."""
    parsed = urlparse(url)
    host = (parsed.hostname or "").lower()
    if parsed.scheme != "https" or host not in ALLOWED_IMAGE_HOSTS:
        raise HTTPException(status_code=403, detail="Media host is not allow-listed")

    try:
        async with httpx.AsyncClient(
            timeout=httpx.Timeout(8.0, connect=3.0),
            follow_redirects=False,
        ) as client:
            resp = await client.get(url, headers={"User-Agent": _USER_AGENT})
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Upstream media fetch failed: {exc}") from exc

    if resp.status_code != 200:
        raise HTTPException(status_code=502, detail=f"Upstream media returned {resp.status_code}")

    content_type = (resp.headers.get("content-type") or "").split(";")[0].strip().lower()
    if not content_type.startswith("image/") or content_type == "image/svg+xml":
        raise HTTPException(status_code=415, detail="Upstream response is not a supported image")

    if len(resp.content) > _MAX_PROXY_BYTES:
        raise HTTPException(status_code=413, detail="Image exceeds maximum allowed size")

    return Response(
        content=resp.content,
        media_type=content_type,
        headers={
            "Cache-Control": "public, max-age=86400, s-maxage=86400",
        },
    )
