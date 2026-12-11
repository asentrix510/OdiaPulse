"""FastAPI routes for Odisha districts and coordinate resolution."""

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, HTTPException, Query

from app.location.data import DISTRICTS_BY_SLUG
from app.location.schemas import (
    DistrictListResponse,
    DistrictResponse,
    LocationResolveResponse,
)
from app.location.services import list_districts, resolve_coordinates, to_district_response

router = APIRouter(prefix="/locations", tags=["Locations"])


@router.get("/districts", response_model=DistrictListResponse)
async def get_districts(
    region: Optional[str] = Query(
        default=None,
        description="Filter by Odisha region (coastal, western, southern, northern, central)",
    ),
    q: Optional[str] = Query(
        default=None,
        description="Search by English/Odia district or city name",
    ),
) -> DistrictListResponse:
    """List all 30 Odisha districts with bilingual names and coordinates."""
    districts = list_districts(region=region, query=q)
    return DistrictListResponse(total=len(districts), districts=districts)


@router.get("/districts/{slug}", response_model=DistrictResponse)
async def get_district(slug: str) -> DistrictResponse:
    """Fetch a single Odisha district by slug."""
    district = DISTRICTS_BY_SLUG.get(slug.strip().lower())
    if not district:
        raise HTTPException(status_code=404, detail=f"District '{slug}' not found")
    return to_district_response(district)


@router.get("/resolve", response_model=LocationResolveResponse)
async def resolve_location(
    lat: float = Query(..., ge=-90, le=90, description="Latitude (-90 to 90)"),
    lon: float = Query(..., ge=-180, le=180, description="Longitude (-180 to 180)"),
) -> LocationResolveResponse:
    """Resolve GPS coordinates to the nearest Odisha district."""
    return await resolve_coordinates(lat, lon)
