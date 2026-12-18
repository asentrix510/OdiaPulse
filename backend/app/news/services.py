"""Odisha News RSS aggregation, deduplication, and querying services."""

from __future__ import annotations

import asyncio
import hashlib
import re
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from html import unescape
from typing import Any, Dict, List, Optional

import feedparser
import httpx
from sqlalchemy import and_, case, delete, desc, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.cache import cache
from app.common import BilingualText
from app.config import get_settings
from app.database.models import NewsArticleORM
from app.http_client import acquire_http_client, get_with_retry
from app.news.feeds import (
    CATEGORY_LABELS,
    NATIONAL_ONLY_SOURCES,
    NEWS_FEEDS,
    NewsFeedSource,
    categorize_article,
    detect_district_slug,
)
from app.news.schemas import NewsArticleResponse, NewsCategoryItem

_TAG_RE = re.compile(r"<[^>]+>")
_REFRESH_LOCK = asyncio.Lock()


def _clean_html(raw: str) -> str:
    """Strip HTML tags and normalize whitespace for RSS summaries."""
    text = unescape(_TAG_RE.sub(" ", raw or ""))
    return " ".join(text.split())[:600]


def _normalize_title_hash(title: str) -> str:
    """Hash normalized alphanumeric/Odia characters to detect cross-feed duplicates."""
    norm = re.sub(r"[^a-z0-9\u0b00-\u0b7f]+", "", title.lower())
    return hashlib.sha256(norm.encode("utf-8")).hexdigest()


def _parse_pub_date(entry: Any) -> datetime:
    for field in ("published", "updated", "created"):
        val = entry.get(field)
        if val:
            try:
                dt = parsedate_to_datetime(val)
                if dt.tzinfo is None:
                    dt = dt.replace(tzinfo=timezone.utc)
                return dt
            except Exception:
                pass
    for struct_field in ("published_parsed", "updated_parsed"):
        st = entry.get(struct_field)
        if st:
            try:
                return datetime(*st[:6], tzinfo=timezone.utc)
            except Exception:
                pass
    return datetime.now(timezone.utc)


def _extract_image(entry: Any) -> Optional[str]:
    media = entry.get("media_content") or entry.get("media_thumbnail")
    if isinstance(media, list) and media:
        url = media[0].get("url")
        if url:
            return url
    enclosures = entry.get("enclosures")
    if isinstance(enclosures, list) and enclosures:
        href = enclosures[0].get("href") or enclosures[0].get("url")
        if href:
            return href
    return None


async def _fetch_single_feed(
    client: httpx.AsyncClient, feed: NewsFeedSource
) -> List[Dict[str, Any]]:
    """Fetch and parse one RSS/Atom feed safely."""
    try:
        resp = await get_with_retry(
            client,
            feed.url,
            headers={"User-Agent": "OdiaPulse/1.0 (+https://odiapulse.local)"},
            retries=1,
        )
        if resp.status_code != 200:
            return []
        parsed = await asyncio.to_thread(feedparser.parse, resp.text)
        articles: List[Dict[str, Any]] = []
        for entry in parsed.entries[:25]:
            link = (entry.get("link") or "").strip()
            title = _clean_html(entry.get("title") or "")
            if not link or not title:
                continue
            summary = _clean_html(entry.get("summary") or entry.get("description") or "")
            category = categorize_article(
                title, summary, feed.default_category, source_name=feed.name
            )
            district_slug = detect_district_slug(title, summary)
            articles.append(
                {
                    "url": link[:700],
                    "title_hash": _normalize_title_hash(title),
                    "title": title[:500],
                    "summary": summary,
                    "source_name": feed.name,
                    "category": category,
                    "district_slug": district_slug,
                    "language": feed.language,
                    "image_url": _extract_image(entry),
                    "published_at": _parse_pub_date(entry),
                    "is_fallback": False,
                }
            )
        return articles
    except Exception:
        return []


async def prune_old_news(db: AsyncSession, retention_days: int = 14) -> int:
    """Delete expired non-fallback articles beyond retention_days."""
    cutoff = datetime.now(timezone.utc) - timedelta(days=retention_days)
    result = await db.execute(
        delete(NewsArticleORM).where(
            NewsArticleORM.is_fallback.is_(False),
            NewsArticleORM.published_at < cutoff,
        )
    )
    return int(result.rowcount or 0)


async def refresh_news_feeds(db: AsyncSession) -> int:
    """Concurrently fetch all permitted RSS feeds and insert deduplicated articles."""
    settings = get_settings()
    if _REFRESH_LOCK.locked():
        return 0

    async with _REFRESH_LOCK:
        async with acquire_http_client(httpx) as client:
            batches = await asyncio.gather(
                *[_fetch_single_feed(client, f) for f in NEWS_FEEDS],
                return_exceptions=False,
            )

        candidates = [item for batch in batches for item in batch]
        if not candidates:
            return 0

        existing_urls = set((await db.execute(select(NewsArticleORM.url))).scalars().all())
        existing_hashes = set((await db.execute(select(NewsArticleORM.title_hash))).scalars().all())

        inserted = 0
        for item in candidates:
            if item["url"] in existing_urls or item["title_hash"] in existing_hashes:
                continue
            existing_urls.add(item["url"])
            existing_hashes.add(item["title_hash"])
            db.add(NewsArticleORM(**item))
            inserted += 1

        pruned = await prune_old_news(db, retention_days=settings.news_retention_days)
        if inserted or pruned:
            await db.commit()
            cache.delete_prefix("news:")
            cache.delete_prefix("briefing:")
        return inserted


async def reclassify_existing_news(db: AsyncSession) -> None:
    """Re-tag cached articles so national feeds stay in 'national' and Odisha districts are matched."""
    rows = (await db.execute(select(NewsArticleORM))).scalars().all()
    changed = False
    for row in rows:
        if row.is_fallback:
            continue
        new_district = detect_district_slug(row.title, row.summary)
        default_cat = "national" if row.source_name in NATIONAL_ONLY_SOURCES else row.category
        new_cat = categorize_article(
            row.title, row.summary, default_cat, source_name=row.source_name
        )
        if row.district_slug != new_district or row.category != new_cat:
            row.district_slug = new_district
            row.category = new_cat
            changed = True
    if changed:
        await db.commit()
        cache.delete_prefix("news:")
        cache.delete_prefix("briefing:")


async def seed_fallback_news_if_empty(db: AsyncSession) -> None:
    """Seed baseline official Odisha info pointers when DB has no news yet."""
    existing_count = len((await db.execute(select(NewsArticleORM.id).limit(1))).scalars().all())
    if existing_count > 0:
        await reclassify_existing_news(db)
        return

    now = datetime.now(timezone.utc)
    baseline = [
        {
            "url": "https://odisha.gov.in/",
            "title_hash": _normalize_title_hash("Government of Odisha Citizen Portal & Public Updates"),
            "title": "Government of Odisha Citizen Portal & Public Updates",
            "summary": "Official portal for Odisha state notifications, welfare schemes, and public announcements.",
            "source_name": "Govt of Odisha",
            "category": "government",
            "district_slug": "khordha",
            "language": "en",
            "published_at": now,
            "is_fallback": True,
        },
        {
            "url": "https://puri.nic.in/",
            "title_hash": _normalize_title_hash("Puri District Cultural & Temple Calendar Information"),
            "title": "Puri District Cultural & Temple Calendar Information",
            "summary": "Information on Srimandir rituals, seasonal festivals, and district public advisories for Puri.",
            "source_name": "Puri District Portal",
            "category": "culture",
            "district_slug": "puri",
            "language": "en",
            "published_at": now,
            "is_fallback": True,
        },
        {
            "url": "https://agri.odisha.gov.in/",
            "title_hash": _normalize_title_hash("Odisha Krushi & Seasonal Crop Advisory"),
            "title": "Odisha Krushi & Seasonal Crop Advisory",
            "summary": "Department of Agriculture & Farmers' Empowerment updates on seasonal crops and farmer welfare schemes.",
            "source_name": "Odisha Agriculture",
            "category": "agriculture",
            "district_slug": None,
            "language": "en",
            "published_at": now,
            "is_fallback": True,
        },
    ]
    for item in baseline:
        db.add(NewsArticleORM(**item))
    await db.commit()
    cache.delete_prefix("news:")
    cache.delete_prefix("briefing:")


def _to_article_response(row: NewsArticleORM) -> NewsArticleResponse:
    en_lbl, od_lbl = CATEGORY_LABELS.get(row.category, ("Odisha News", "ଓଡ଼ିଶା ଖବର"))
    return NewsArticleResponse(
        id=row.id,
        title=row.title,
        summary=row.summary,
        url=row.url,
        source_name=row.source_name,
        category=row.category,
        category_label=BilingualText(en=en_lbl, od=od_lbl),
        district_slug=row.district_slug,
        language=row.language,
        image_url=row.image_url,
        published_at=row.published_at,
        is_fallback=row.is_fallback,
    )


def get_news_categories() -> List[NewsCategoryItem]:
    """Return bilingual list of supported news categories."""
    return [
        NewsCategoryItem(key=k, label=BilingualText(en=en, od=od))
        for k, (en, od) in CATEGORY_LABELS.items()
    ]


async def query_news(
    db: AsyncSession,
    category: Optional[str] = None,
    district: Optional[str] = None,
    q: Optional[str] = None,
    language: Optional[str] = None,
    page: int = 1,
    page_size: int = 20,
) -> tuple[int, List[NewsArticleResponse]]:
    """Query cached news articles with hyperlocal district prioritization."""
    cat = category.strip().lower() if category else None
    dist_key = district.strip().lower() if district else ""
    lang_key = language.strip().lower() if language else ""
    query_clean = q.strip() if q else ""
    cache_key = f"news:list:{cat or ''}:{dist_key}:{lang_key}:{page}:{page_size}"
    if not query_clean:
        cached = cache.get(cache_key)
        if cached is not None:
            return cached

    stmt = select(NewsArticleORM)

    if cat:
        if cat == "district":
            stmt = stmt.where(NewsArticleORM.district_slug.is_not(None))
        else:
            stmt = stmt.where(NewsArticleORM.category == cat)
    else:
        # Default / hyperlocal view excludes national-only items unless user picks National tab
        stmt = stmt.where(
            NewsArticleORM.category != "national",
            NewsArticleORM.source_name.not_in(NATIONAL_ONLY_SOURCES),
        )

    order_clauses = []
    if district:
        d_slug = district.strip().lower()
        odisha_mention = or_(
            NewsArticleORM.title.ilike("%odisha%"),
            NewsArticleORM.summary.ilike("%odisha%"),
            NewsArticleORM.title.ilike("% odia%"),
            NewsArticleORM.summary.ilike("% odia%"),
        )
        if cat != "national":
            stmt = stmt.where(
                or_(
                    NewsArticleORM.district_slug == d_slug,
                    and_(NewsArticleORM.district_slug.is_(None), odisha_mention),
                )
            )
        else:
            stmt = stmt.where(
                or_(NewsArticleORM.district_slug == d_slug, NewsArticleORM.district_slug.is_(None))
            )
        # Rank exact district matches first, then explicit Odisha/Odia stories, then newest
        order_clauses.append(
            case((NewsArticleORM.district_slug == d_slug, 0), else_=1)
        )

    order_clauses.append(
        case(
            (
                or_(
                    NewsArticleORM.title.ilike("%odisha%"),
                    NewsArticleORM.summary.ilike("%odisha%"),
                    NewsArticleORM.title.ilike("% odia%"),
                    NewsArticleORM.summary.ilike("% odia%"),
                ),
                0,
            ),
            else_=1,
        )
    )
    order_clauses.append(NewsArticleORM.is_fallback.asc())
    order_clauses.append(desc(NewsArticleORM.published_at))

    if language:
        stmt = stmt.where(NewsArticleORM.language == language.strip().lower())

    if q:
        pattern = f"%{q.strip()}%"
        stmt = stmt.where(
            or_(
                NewsArticleORM.title.ilike(pattern),
                NewsArticleORM.summary.ilike(pattern),
            )
        )

    count_stmt = stmt.with_only_columns(func.count()).order_by(None)
    total = int((await db.execute(count_stmt)).scalar_one() or 0)
    start = (page - 1) * page_size
    page_rows = (
        await db.execute(stmt.order_by(*order_clauses).offset(start).limit(page_size))
    ).scalars().all()
    result = (total, [_to_article_response(r) for r in page_rows])
    if not query_clean:
        cache.set(cache_key, result, ttl_seconds=120)
    return result
