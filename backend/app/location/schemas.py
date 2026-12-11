"""Pydantic response schemas for Odisha districts and geolocation resolution."""

from __future__ import annotations

from typing import List, Optional

from pydantic import BaseModel

from app.common import BilingualText


class DistrictResponse(BaseModel):
    """Bilingual Odisha district details."""

    slug: str
    name: BilingualText
    headquarters: BilingualText
    region: str
    lat: float
    lon: float
    aliases: List[str]


class DistrictListResponse(BaseModel):
    """Filtered list of Odisha districts."""

    total: int
    districts: List[DistrictResponse]


class LocationResolveResponse(BaseModel):
    """Result of resolving browser coordinates to an Odisha district."""

    district: DistrictResponse
    distance_km: Optional[float] = None
    resolved_place: Optional[str] = None
    in_odisha: bool = True
    source: str
