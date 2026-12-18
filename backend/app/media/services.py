"""Async Wikimedia Commons / Wikipedia real photo resolver with 24h caching."""

from __future__ import annotations

import logging
from typing import Dict, List, Optional
from urllib.parse import quote

import httpx

from app.cache import cache
from app.common import BilingualText
from app.http_client import acquire_http_client, get_with_retry
from app.location.services import get_district_or_default
from app.media.places_data import (
    CULTURAL_HIGHLIGHT_WIKI_TITLES,
    DISTRICT_PLACES,
    FESTIVAL_WIKI_TITLES,
)
from app.media.schemas import (
    DistrictPlaceItem,
    DistrictPlacesResponse,
    FestivalMediaResponse,
    MediaAssetResponse,
)

logger = logging.getLogger("odiapulse.media")

_WIKI_API = "https://en.wikipedia.org/w/api.php"
_COMMONS_API = "https://commons.wikimedia.org/w/api.php"
_USER_AGENT = "OdiaPulse/1.0 (https://odia-pulse.vercel.app; contact@odiapulse.local)"
_MEDIA_CACHE_TTL_SECONDS = 86_400  # 24 hours
_VALID_IMG_EXTS = (".jpg", ".jpeg", ".webp", ".png")
_BAD_WORDS = ("logo", "icon", "flag", "map", "diagram", "coat_of_arms", "seal", "locator")


def _wiki_page_url(title: str) -> str:
    return f"https://en.wikipedia.org/wiki/{quote(title.replace(' ', '_'))}"


def _is_good_photo_url(url: str) -> bool:
    low = url.lower().split("?")[0]
    if not any(low.endswith(ext) for ext in _VALID_IMG_EXTS):
        return False
    return not any(word in low for word in _BAD_WORDS)


async def _batch_fetch_wikipedia_thumbnails(
    titles: List[str], thumb_size: int = 800
) -> Dict[str, tuple[Optional[str], str]]:
    """Fetch real Wikipedia pageimage thumbnails + canonical URLs in batches of <= 20."""
    unique_titles = list(dict.fromkeys(t for t in titles if t))
    results: Dict[str, tuple[Optional[str], str]] = {}
    if not unique_titles:
        return results

    try:
        async with acquire_http_client(httpx) as client:
            for i in range(0, len(unique_titles), 20):
                chunk = unique_titles[i : i + 20]
                resp = await get_with_retry(
                    client,
                    _WIKI_API,
                    params={
                        "action": "query",
                        "format": "json",
                        "titles": "|".join(chunk),
                        "prop": "pageimages|info",
                        "pithumbsize": thumb_size,
                        "inprop": "url",
                        "redirects": 1,
                    },
                    headers={"User-Agent": _USER_AGENT},
                    retries=1,
                )
                if resp.status_code != 200:
                    continue
                payload = resp.json().get("query", {})
                norm_map = {
                    n["from"]: n["to"] for n in payload.get("normalized", []) if "from" in n and "to" in n
                }
                redir_map = {
                    r["from"]: r["to"] for r in payload.get("redirects", []) if "from" in r and "to" in r
                }
                pages_by_title: Dict[str, dict] = {}
                for page in payload.get("pages", {}).values():
                    pt = page.get("title")
                    if pt:
                        pages_by_title[pt] = page

                for raw_title in chunk:
                    t = norm_map.get(raw_title, raw_title)
                    for _ in range(3):
                        if t in redir_map:
                            t = redir_map[t]
                        else:
                            break
                    page = pages_by_title.get(t, {})
                    thumb = (page.get("thumbnail") or {}).get("source")
                    if thumb and not _is_good_photo_url(thumb):
                        thumb = None
                    fullurl = page.get("fullurl") or _wiki_page_url(raw_title)
                    results[raw_title] = (thumb, fullurl)
    except Exception as exc:
        logger.debug("Wikipedia batch thumbnail fetch failed: %s", exc)
    return results


async def _commons_fallback_search(query: str) -> Optional[str]:
    """Search Wikimedia Commons directly for a real photograph when a Wikipedia page has none."""
    try:
        async with acquire_http_client(httpx) as client:
            resp = await get_with_retry(
                client,
                _COMMONS_API,
                params={
                    "action": "query",
                    "format": "json",
                    "generator": "search",
                    "gsrnamespace": 6,
                    "gsrlimit": 4,
                    "gsrsearch": f"{query} Odisha",
                    "prop": "imageinfo",
                    "iiprop": "url|mime",
                    "iiurlwidth": 800,
                },
                headers={"User-Agent": _USER_AGENT},
                retries=0,
            )
            if resp.status_code != 200:
                return None
            pages = resp.json().get("query", {}).get("pages", {}).values()
            for page in pages:
                infos = page.get("imageinfo") or []
                if not infos:
                    continue
                mime = infos[0].get("mime", "")
                if not mime.startswith("image/") or "svg" in mime:
                    continue
                url = infos[0].get("thumburl") or infos[0].get("url")
                if url and _is_good_photo_url(url):
                    return url
    except Exception:
        return None
    return None


async def get_district_places(district_slug: Optional[str] = None) -> DistrictPlacesResponse:
    """Return 10 popular real places for a district with Wikimedia Commons photos."""
    district = get_district_or_default(district_slug)
    cache_key = f"media:places:{district.slug}"
    cached = await cache.aget_model(cache_key, DistrictPlacesResponse)
    if cached is not None:
        return cached

    specs = DISTRICT_PLACES.get(district.slug, DISTRICT_PLACES["khordha"])
    wiki_map = await _batch_fetch_wikipedia_thumbnails([s.wiki_title for s in specs], thumb_size=800)

    places: List[DistrictPlaceItem] = []
    for spec in specs:
        thumb, src_url = wiki_map.get(spec.wiki_title, (None, _wiki_page_url(spec.wiki_title)))
        if not thumb:
            thumb = await _commons_fallback_search(spec.name_en)
        places.append(
            DistrictPlaceItem(
                name=BilingualText(en=spec.name_en, od=spec.name_od),
                wiki_title=spec.wiki_title,
                image_url=thumb,
                source_url=src_url,
            )
        )

    response = DistrictPlacesResponse(
        district_slug=district.slug,
        district_name=BilingualText(en=district.name_en, od=district.name_od),
        total=len(places),
        places=places,
    )
    if any(p.image_url for p in places):
        await cache.aset_model(cache_key, response, ttl_seconds=_MEDIA_CACHE_TTL_SECONDS)
    return response


async def get_cultural_highlight_media(title_en: str) -> MediaAssetResponse:
    """Return an exact real Wikimedia Commons photograph for a Daily Cultural Highlight."""
    wiki_title = CULTURAL_HIGHLIGHT_WIKI_TITLES.get(title_en, title_en)
    cache_key = f"media:culture:{wiki_title.lower()}"
    cached = await cache.aget_model(cache_key, MediaAssetResponse)
    if cached is not None:
        return cached

    wiki_map = await _batch_fetch_wikipedia_thumbnails([wiki_title], thumb_size=800)
    thumb, src_url = wiki_map.get(wiki_title, (None, _wiki_page_url(wiki_title)))
    if not thumb:
        thumb = await _commons_fallback_search(title_en)

    asset = MediaAssetResponse(title=title_en, image_url=thumb, source_url=src_url)
    if thumb:
        await cache.aset_model(cache_key, asset, ttl_seconds=_MEDIA_CACHE_TTL_SECONDS)
    return asset


async def get_festival_media_pool() -> FestivalMediaResponse:
    """Return real copyright-free Odisha festival photographs from Wikimedia Commons."""
    cache_key = "media:festivals:pool"
    cached = await cache.aget_model(cache_key, FestivalMediaResponse)
    if cached is not None:
        return cached

    wiki_map = await _batch_fetch_wikipedia_thumbnails([t for _, t in FESTIVAL_WIKI_TITLES], thumb_size=800)
    items: List[MediaAssetResponse] = []
    for label, wiki_title in FESTIVAL_WIKI_TITLES:
        thumb, src_url = wiki_map.get(wiki_title, (None, _wiki_page_url(wiki_title)))
        if thumb:
            items.append(MediaAssetResponse(title=label, image_url=thumb, source_url=src_url))

    resp = FestivalMediaResponse(items=items)
    if items:
        await cache.aset_model(cache_key, resp, ttl_seconds=_MEDIA_CACHE_TTL_SECONDS)
    return resp
