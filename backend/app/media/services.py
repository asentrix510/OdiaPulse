"""Multi-source real photo resolver (Openverse/Flickr, Pexels, Unsplash, Wikipedia/Wikimedia)."""

from __future__ import annotations

import asyncio
import logging
from typing import Dict, List, Optional, Tuple
from urllib.parse import quote

import httpx

from app.cache import cache
from app.common import BilingualText
from app.config import get_settings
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
_OPENVERSE_API = "https://api.openverse.org/v1/images/"
_PEXELS_API = "https://api.pexels.com/v1/search"
_UNSPLASH_API = "https://api.unsplash.com/search/photos"
_USER_AGENT = "OdiaPulse/1.0 (https://odia-pulse.vercel.app; mailto:contact@odiapulse.local)"
_MEDIA_CACHE_TTL_SECONDS = 86_400  # 24 hours
ALLOWED_IMAGE_HOSTS = frozenset(
    {
        "upload.wikimedia.org",
        "thumb.wikimedia.org",
        "live.staticflickr.com",
        "images.pexels.com",
        "images.unsplash.com",
    }
)
_VALID_IMG_EXTS = (".jpg", ".jpeg", ".webp")
_BAD_WORDS = (
    "logo",
    "icon",
    "flag",
    "map",
    "location_map",
    "locator_map",
    "diagram",
    "coat_of_arms",
    "emblem",
    "seal",
    "locator",
    "stamp",
    "plaque",
    "signboard",
    "notice",
    "poster",
    "document",
    "screenshot",
    "sketch",
    "chart",
    "graph",
    "inscribed",
    "inscription",
)
_SOURCE_LABELS = {
    "flickr": "Flickr (CC)",
    "wikimedia": "Wikimedia Commons",
    "rawpixel": "Rawpixel (CC0)",
    "stocksnap": "StockSnap (CC0)",
    "smithsonian": "Smithsonian (CC0)",
    "pexels": "Pexels",
    "unsplash": "Unsplash",
}

PhotoCandidate = Tuple[str, str, str]  # (image_url, source_url, attribution)


def _wiki_page_url(title: str) -> str:
    return f"https://en.wikipedia.org/wiki/{quote(title.replace(' ', '_'))}"


def _is_good_photo_url(url: str) -> bool:
    low = url.lower().split("?")[0]
    if not any(low.endswith(ext) for ext in _VALID_IMG_EXTS):
        return False
    return not any(word in low for word in _BAD_WORDS)


def _photo_quality_score(
    url: str,
    width: Optional[int],
    height: Optional[int],
    title: str = "",
) -> int:
    """Score real photo candidates: prefer crisp, landscape travel photography."""
    if not url:
        return -1
    low_title = title.lower()
    if any(word in low_title for word in _BAD_WORDS):
        return -1
    low_url = url.lower().split("?")[0]
    if any(word in low_url for word in _BAD_WORDS):
        return -1
    if low_url.endswith((".svg", ".pdf", ".gif", ".tif", ".tiff")):
        return -1

    score = 0
    if width and height and height > 0:
        if width < 480 or height < 300:
            return -1  # Reject tiny/blurry thumbnails
        ratio = width / height
        if ratio < 0.72 or ratio > 2.5:
            return -1  # Reject extreme portrait/panoramic strips
        if 1.15 <= ratio <= 1.95:
            score += 40  # Ideal 4:3 / 16:9 card framing
        elif 0.9 <= ratio < 1.15:
            score += 20
        if width >= 1000:
            score += 30
        elif width >= 700:
            score += 20
        else:
            score += 10
    else:
        score += 10

    if low_url.endswith((".jpg", ".jpeg", ".webp")):
        score += 15
    return score


async def _batch_fetch_wikipedia_thumbnails(
    titles: List[str], thumb_size: int = 1000
) -> Dict[str, Tuple[Optional[PhotoCandidate], int]]:
    """Fetch Wikipedia pageimage thumbnails with dimensions & quality scoring (strict 3s timeout)."""
    unique_titles = list(dict.fromkeys(t for t in titles if t))
    results: Dict[str, Tuple[Optional[PhotoCandidate], int]] = {}
    if not unique_titles:
        return results

    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(3.5, connect=2.0)) as client:
            for i in range(0, len(unique_titles), 20):
                chunk = unique_titles[i : i + 20]
                resp = await client.get(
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
                )
                if resp.status_code != 200:
                    continue
                payload = resp.json().get("query", {})
                norm_map = {
                    n["from"]: n["to"]
                    for n in payload.get("normalized", [])
                    if "from" in n and "to" in n
                }
                redir_map = {
                    r["from"]: r["to"]
                    for r in payload.get("redirects", [])
                    if "from" in r and "to" in r
                }
                pages_by_title = {
                    page["title"]: page
                    for page in payload.get("pages", {}).values()
                    if page.get("title")
                }

                for raw_title in chunk:
                    t = norm_map.get(raw_title, raw_title)
                    for _ in range(3):
                        if t in redir_map:
                            t = redir_map[t]
                        else:
                            break
                    page = pages_by_title.get(t, {})
                    thumb_info = page.get("thumbnail") or {}
                    thumb = thumb_info.get("source")
                    fullurl = page.get("fullurl") or _wiki_page_url(raw_title)
                    score = _photo_quality_score(
                        thumb or "",
                        thumb_info.get("width"),
                        thumb_info.get("height"),
                        title=page.get("pageimage") or "",
                    )
                    if thumb and score >= 0:
                        results[raw_title] = ((thumb, fullurl, "Wikimedia Commons"), score)
                    else:
                        results[raw_title] = (None, -1)
    except Exception as exc:
        logger.debug("Wikipedia batch thumbnail fetch failed: %s", exc)
    return results


async def _search_pexels(query: str) -> Optional[PhotoCandidate]:
    """Optional high-resolution travel photo search via Pexels API (when configured)."""
    api_key = get_settings().pexels_api_key.strip()
    if not api_key:
        return None
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(2.5, connect=1.5)) as client:
            resp = await client.get(
                _PEXELS_API,
                params={"query": f"{query} Odisha India", "orientation": "landscape", "per_page": 3},
                headers={"Authorization": api_key, "User-Agent": _USER_AGENT},
            )
            if resp.status_code != 200:
                return None
            photos = resp.json().get("photos") or []
            if not photos:
                return None
            p = photos[0]
            url = (p.get("src") or {}).get("large") or (p.get("src") or {}).get("medium")
            if not url:
                return None
            return (url, p.get("url") or "https://www.pexels.com", "Pexels")
    except Exception:
        return None


async def _search_unsplash(query: str) -> Optional[PhotoCandidate]:
    """Optional high-resolution photo search via Unsplash API (when configured)."""
    access_key = get_settings().unsplash_access_key.strip()
    if not access_key:
        return None
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(2.5, connect=1.5)) as client:
            resp = await client.get(
                _UNSPLASH_API,
                params={"query": f"{query} Odisha India", "orientation": "landscape", "per_page": 3},
                headers={"Authorization": f"Client-ID {access_key}", "User-Agent": _USER_AGENT},
            )
            if resp.status_code != 200:
                return None
            results = resp.json().get("results") or []
            if not results:
                return None
            p = results[0]
            url = (p.get("urls") or {}).get("regular")
            if not url:
                return None
            link = (p.get("links") or {}).get("html") or "https://unsplash.com"
            return (url, link, "Unsplash")
    except Exception:
        return None


async def _search_openverse(query: str) -> Optional[Tuple[PhotoCandidate, int]]:
    """Search Openverse (Flickr, Rawpixel, StockSnap, Museums, Wikimedia) with strict 2.5s timeout."""
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(2.5, connect=1.5)) as client:
            resp = await client.get(
                _OPENVERSE_API,
                params={
                    "q": f"{query} Odisha",
                    "license_type": "commercial",
                    "extension": "jpg",
                    "page_size": 6,
                },
                headers={"User-Agent": _USER_AGENT},
            )
            if resp.status_code != 200:
                return None
            best: Optional[Tuple[PhotoCandidate, int]] = None
            for item in resp.json().get("results") or []:
                url = item.get("url") or ""
                if not url.startswith("https://"):
                    continue
                # Never use api.openverse.org/.../thumb/ (returns 403/424); use direct origin URL
                from urllib.parse import urlparse

                host = (urlparse(url).hostname or "").lower()
                if host not in ALLOWED_IMAGE_HOSTS:
                    continue
                src_key = (item.get("source") or "openverse").lower()
                width = item.get("width")
                height = item.get("height")
                score = _photo_quality_score(url, width, height, title=item.get("title") or "")
                if score < 0:
                    continue
                if src_key in ("flickr", "rawpixel", "stocksnap"):
                    score += 10
                attribution = _SOURCE_LABELS.get(src_key, src_key.title())
                landing = item.get("foreign_landing_url") or url
                if best is None or score > best[1]:
                    best = ((url, landing, attribution), score)
            return best
    except Exception:
        return None


async def _commons_fallback_search(query: str) -> Optional[PhotoCandidate]:
    """Search Wikimedia Commons directly for a crisp landscape photograph (strict 2.5s timeout)."""
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(2.5, connect=1.5)) as client:
            resp = await client.get(
                _COMMONS_API,
                params={
                    "action": "query",
                    "format": "json",
                    "generator": "search",
                    "gsrnamespace": 6,
                    "gsrlimit": 5,
                    "gsrsearch": f"{query} Odisha",
                    "prop": "imageinfo",
                    "iiprop": "url|size|mime",
                    "iiurlwidth": 960,
                },
                headers={"User-Agent": _USER_AGENT},
            )
            if resp.status_code != 200:
                return None
            best: Optional[Tuple[PhotoCandidate, int]] = None
            for page in resp.json().get("query", {}).get("pages", {}).values():
                infos = page.get("imageinfo") or []
                if not infos:
                    continue
                info = infos[0]
                mime = info.get("mime", "")
                if not mime.startswith("image/") or "svg" in mime:
                    continue
                url = info.get("thumburl") or info.get("url") or ""
                if not _is_good_photo_url(url):
                    continue
                score = _photo_quality_score(
                    url,
                    info.get("thumbwidth") or info.get("width"),
                    info.get("thumbheight") or info.get("height"),
                    title=page.get("title") or "",
                )
                if score < 0:
                    continue
                landing = info.get("descriptionurl") or url
                if best is None or score > best[1]:
                    best = ((url, landing, "Wikimedia Commons"), score)
            return best[0] if best else None
    except Exception:
        return None


_GENERIC_QUERY_WORDS = frozenset(
    {
        "temple",
        "shrine",
        "waterfall",
        "falls",
        "lake",
        "beach",
        "hill",
        "hills",
        "river",
        "dam",
        "park",
        "sanctuary",
        "fort",
        "palace",
        "museum",
        "town",
        "cave",
        "caves",
        "odisha",
        "india",
        "district",
    }
)


def _matches_query_subject(query: str, title: str, url: str) -> bool:
    """Require at least one distinctive subject word from the query in the fallback image title or URL."""
    haystack = f"{title} {url}".lower()
    keywords = [
        tok
        for tok in "".join(ch if ch.isalnum() else " " for ch in query.lower()).split()
        if len(tok) >= 4 and tok not in _GENERIC_QUERY_WORDS
    ]
    if not keywords:
        return False
    return any(k in haystack for k in keywords)


async def _resolve_best_photo(
    query: str,
    wiki_candidate: Optional[PhotoCandidate],
    wiki_score: int,
    sem: asyncio.Semaphore,
    allow_slow_fallbacks: bool = True,
) -> Optional[PhotoCandidate]:
    """Fast-path valid Wikipedia photos; only accept fallback photos that match the exact subject."""
    if not allow_slow_fallbacks:
        return wiki_candidate

    if wiki_candidate and wiki_score >= 40:
        return wiki_candidate

    async with sem:
        settings = get_settings()
        if settings.pexels_api_key.strip():
            pexels = await _search_pexels(query)
            if pexels and _matches_query_subject(query, pexels[1], pexels[0]):
                return pexels
        if settings.unsplash_access_key.strip():
            unsplash = await _search_unsplash(query)
            if unsplash and _matches_query_subject(query, unsplash[1], unsplash[0]):
                return unsplash

        if wiki_candidate:
            return wiki_candidate

        try:
            ov_res, commons_res = await asyncio.wait_for(
                asyncio.gather(
                    _search_openverse(query),
                    _commons_fallback_search(query),
                    return_exceptions=True,
                ),
                timeout=3.0,
            )
            if isinstance(ov_res, tuple) and ov_res:
                cand = ov_res[0]
                if _matches_query_subject(query, cand[1], cand[0]):
                    return cand
            if isinstance(commons_res, tuple) and commons_res:
                if _matches_query_subject(query, commons_res[1], commons_res[0]):
                    return commons_res
        except asyncio.TimeoutError:
            return None
        return None


async def get_district_places(district_slug: Optional[str] = None) -> DistrictPlacesResponse:
    """Return 10 popular real places for a district with best-available copyright-free photos."""
    district = get_district_or_default(district_slug)
    cache_key = f"media:places:v5:{district.slug}"
    cached = await cache.aget_model(cache_key, DistrictPlacesResponse)
    if cached is not None:
        return cached

    specs = DISTRICT_PLACES.get(district.slug, DISTRICT_PLACES["khordha"])
    wiki_map = await _batch_fetch_wikipedia_thumbnails([s.wiki_title for s in specs], thumb_size=1000)
    sem = asyncio.Semaphore(4)

    async def _build_one(spec) -> DistrictPlaceItem:
        wiki_cand, wiki_score = wiki_map.get(spec.wiki_title, (None, -1))
        chosen = await _resolve_best_photo(spec.name_en, wiki_cand, wiki_score, sem)
        default_url = _wiki_page_url(spec.wiki_title)
        if chosen:
            img_url, src_url, attribution = chosen
            return DistrictPlaceItem(
                name=BilingualText(en=spec.name_en, od=spec.name_od),
                wiki_title=spec.wiki_title,
                image_url=img_url,
                source_url=src_url or default_url,
                attribution=attribution,
            )
        return DistrictPlaceItem(
            name=BilingualText(en=spec.name_en, od=spec.name_od),
            wiki_title=spec.wiki_title,
            image_url=None,
            source_url=default_url,
            attribution="Wikipedia",
        )

    try:
        places = list(
            await asyncio.wait_for(
                asyncio.gather(*[_build_one(s) for s in specs]),
                timeout=4.5,
            )
        )
    except asyncio.TimeoutError:
        # Guarantee fast response even if external photo CDNs stall
        places = []
        for s in specs:
            wiki_cand, _ = wiki_map.get(s.wiki_title, (None, -1))
            default_url = _wiki_page_url(s.wiki_title)
            if wiki_cand:
                img_url, src_url, attribution = wiki_cand
                places.append(
                    DistrictPlaceItem(
                        name=BilingualText(en=s.name_en, od=s.name_od),
                        wiki_title=s.wiki_title,
                        image_url=img_url,
                        source_url=src_url or default_url,
                        attribution=attribution,
                    )
                )
            else:
                places.append(
                    DistrictPlaceItem(
                        name=BilingualText(en=s.name_en, od=s.name_od),
                        wiki_title=s.wiki_title,
                        image_url=None,
                        source_url=default_url,
                        attribution="Wikipedia",
                    )
                )

    # Deduplicate repeated image URLs within a single district so cards never show cloned photos
    seen_urls: set[str] = set()
    deduped_places: List[DistrictPlaceItem] = []
    for item in places:
        if item.image_url and item.image_url in seen_urls:
            deduped_places.append(item.model_copy(update={"image_url": None}))
        else:
            if item.image_url:
                seen_urls.add(item.image_url)
            deduped_places.append(item)
    places = deduped_places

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
    """Return an exact real copyright-free photo for a Daily Cultural Highlight."""
    wiki_title = CULTURAL_HIGHLIGHT_WIKI_TITLES.get(title_en, title_en)
    cache_key = f"media:culture:v4:{wiki_title.lower()}"
    cached = await cache.aget_model(cache_key, MediaAssetResponse)
    if cached is not None:
        return cached

    wiki_map = await _batch_fetch_wikipedia_thumbnails([wiki_title], thumb_size=1000)
    wiki_cand, wiki_score = wiki_map.get(wiki_title, (None, -1))
    sem = asyncio.Semaphore(1)
    chosen = await _resolve_best_photo(title_en, wiki_cand, wiki_score, sem)

    if chosen:
        img_url, src_url, attribution = chosen
        asset = MediaAssetResponse(
            title=title_en,
            image_url=img_url,
            source_url=src_url,
            attribution=attribution,
        )
        await cache.aset_model(cache_key, asset, ttl_seconds=_MEDIA_CACHE_TTL_SECONDS)
        return asset

    return MediaAssetResponse(
        title=title_en,
        image_url=None,
        source_url=_wiki_page_url(wiki_title),
        attribution="Wikipedia",
    )


async def get_festival_media_pool() -> FestivalMediaResponse:
    """Return high-quality real copyright-free Odisha festival & temple photographs."""
    cache_key = "media:festivals:v4:pool"
    cached = await cache.aget_model(cache_key, FestivalMediaResponse)
    if cached is not None:
        return cached

    wiki_map = await _batch_fetch_wikipedia_thumbnails(
        [t for _, t in FESTIVAL_WIKI_TITLES], thumb_size=1000
    )
    items: List[MediaAssetResponse] = []
    for label, wiki_title in FESTIVAL_WIKI_TITLES:
        cand, _ = wiki_map.get(wiki_title, (None, -1))
        if cand:
            img_url, src_url, attribution = cand
            items.append(
                MediaAssetResponse(
                    title=label,
                    image_url=img_url,
                    source_url=src_url,
                    attribution=attribution,
                )
            )

    resp = FestivalMediaResponse(items=items)
    if items:
        await cache.aset_model(cache_key, resp, ttl_seconds=_MEDIA_CACHE_TTL_SECONDS)
    return resp
