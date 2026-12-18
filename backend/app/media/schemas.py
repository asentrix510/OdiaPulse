"""Pydantic schemas for copyright-free Wikimedia Commons media responses."""

from __future__ import annotations

from typing import List, Optional

from pydantic import BaseModel

from app.common import BilingualText


class DistrictPlaceItem(BaseModel):
    name: BilingualText
    wiki_title: str
    image_url: Optional[str] = None
    source_url: str
    attribution: str = "Wikimedia Commons"


class DistrictPlacesResponse(BaseModel):
    district_slug: str
    district_name: BilingualText
    total: int
    places: List[DistrictPlaceItem]


class MediaAssetResponse(BaseModel):
    title: str
    image_url: Optional[str] = None
    source_url: str
    attribution: str = "Wikimedia Commons"


class FestivalMediaResponse(BaseModel):
    items: List[MediaAssetResponse]
