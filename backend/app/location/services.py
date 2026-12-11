"""Location services: district filtering, Haversine nearest lookup, and OpenStreetMap reverse geocoding."""

from __future__ import annotations

import math
from typing import List, Optional

import httpx

from app.cache import cache
from app.common import BilingualText
from app.config import get_settings
from app.location.data import DISTRICTS_BY_SLUG, ODISHA_DISTRICTS, OdishaDistrict
from app.location.schemas import DistrictResponse, LocationResolveResponse


def to_district_response(d: OdishaDistrict) -> DistrictResponse:
    """Convert internal dataclass to bilingual API schema."""
    return DistrictResponse(
        slug=d.slug,
        name=BilingualText(en=d.name_en, od=d.name_od),
        headquarters=BilingualText(en=d.hq_en, od=d.hq_od),
        region=d.region,
        lat=d.lat,
        lon=d.lon,
        aliases=list(d.aliases),
    )


def get_district_or_default(slug: Optional[str]) -> OdishaDistrict:
    """Resolve a district by slug, name, or city alias; fallback to default (Khordha)."""
    if slug:
        normalized = slug.strip().lower()
        if normalized in DISTRICTS_BY_SLUG:
            return DISTRICTS_BY_SLUG[normalized]
        for d in ODISHA_DISTRICTS:
            if normalized in (d.name_en.lower(), d.hq_en.lower(), *d.aliases):
                return d
    settings = get_settings()
    return DISTRICTS_BY_SLUG[settings.default_district_slug]


def list_districts(region: Optional[str] = None, query: Optional[str] = None) -> List[DistrictResponse]:
    """Filter districts by Odisha region and/or search keyword."""
    results: List[OdishaDistrict] = []
    q = query.strip().lower() if query else None
    reg = region.strip().lower() if region else None

    for d in ODISHA_DISTRICTS:
        if reg and d.region != reg:
            continue
        if q:
            haystack = " ".join([d.slug, d.name_en, d.name_od, d.hq_en, d.hq_od, *d.aliases]).lower()
            if q not in haystack:
                continue
        results.append(d)
    return [to_district_response(d) for d in results]


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate great-circle distance (km) between two points on Earth."""
    earth_radius_km = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * earth_radius_km * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def find_nearest_district(lat: float, lon: float) -> tuple[OdishaDistrict, float]:
    """Find the closest Odisha district to `(lat, lon)` using Haversine distance."""
    best = ODISHA_DISTRICTS[0]
    best_dist = float("inf")
    for d in ODISHA_DISTRICTS:
        dist = haversine_km(lat, lon, d.lat, d.lon)
        if dist < best_dist:
            best = d
            best_dist = dist
    return best, round(best_dist, 1)


async def resolve_coordinates(lat: float, lon: float) -> LocationResolveResponse:
    """Resolve user coordinates via OpenStreetMap Nominatim (cached) with Haversine fallback."""
    cache_key = f"osm:rev:{round(lat, 2)}:{round(lon, 2)}"
    cached = cache.get(cache_key)
    if cached is not None:
        return cached

    nearest, dist_km = find_nearest_district(lat, lon)
    in_odisha_bbox = (17.7 <= lat <= 22.7) and (81.2 <= lon <= 87.6)
    resolved_place: Optional[str] = None
    source = "haversine_odisha"

    settings = get_settings()
    try:
        async with httpx.AsyncClient(timeout=min(settings.http_timeout_seconds, 5.0)) as client:
            resp = await client.get(
                "https://nominatim.openstreetmap.org/reverse",
                params={"format": "jsonv2", "lat": lat, "lon": lon, "zoom": 10},
                headers={"User-Agent": "OdiaPulse/1.0 (https://odiapulse.local)"},
            )
            if resp.status_code == 200:
                payload = resp.json()
                addr = payload.get("address", {})
                state = (addr.get("state") or "").lower()
                in_odisha_bbox = "odisha" in state or "orissa" in state or in_odisha_bbox
                resolved_place = payload.get("display_name")
                district_raw = addr.get("state_district") or addr.get("county") or addr.get("city") or ""
                if district_raw and in_odisha_bbox:
                    cleaned = district_raw.lower().replace(" district", "").strip()
                    matched = get_district_or_default(cleaned)
                    if cleaned in (
                        matched.slug,
                        matched.name_en.lower(),
                        matched.hq_en.lower(),
                        *matched.aliases,
                    ):
                        nearest = matched
                source = "openstreetmap_nominatim"
    except Exception:
        # External API failure falls back gracefully to deterministic Haversine nearest district
        pass

    result = LocationResolveResponse(
        district=to_district_response(nearest),
        distance_km=dist_km,
        resolved_place=resolved_place,
        in_odisha=in_odisha_bbox,
        source=source,
    )
    cache.set(cache_key, result, ttl_seconds=86400)
    return result
