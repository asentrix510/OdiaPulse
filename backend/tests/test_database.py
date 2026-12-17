"""Tests for Step 4 database hardening: SQLite WAL mode, SQL news pagination, and retention pruning."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

from sqlalchemy import select, text

from app.database.models import NewsArticleORM
from app.database.session import AsyncSessionLocal
from app.news.services import prune_old_news, query_news


async def test_sqlite_wal_pragma_enabled() -> None:
    async with AsyncSessionLocal() as db:
        mode = (await db.execute(text("PRAGMA journal_mode;"))).scalar_one()
        assert str(mode).lower() == "wal"


async def test_news_sql_pagination_and_pruning() -> None:
    now = datetime.now(timezone.utc)
    old_url = "https://example.com/old-article-step4"
    fresh_url = "https://example.com/fresh-article-step4"

    async with AsyncSessionLocal() as db:
        db.add_all(
            [
                NewsArticleORM(
                    url=old_url,
                    title_hash="oldhashstep4",
                    title="Old Odisha Event",
                    summary="Odisha historical summary",
                    source_name="Test Feed",
                    category="odisha",
                    district_slug="khordha",
                    language="en",
                    published_at=now - timedelta(days=30),
                    is_fallback=False,
                ),
                NewsArticleORM(
                    url=fresh_url,
                    title_hash="freshhashstep4",
                    title="Fresh Odisha Update",
                    summary="Odisha current summary",
                    source_name="Test Feed",
                    category="odisha",
                    district_slug="khordha",
                    language="en",
                    published_at=now,
                    is_fallback=False,
                ),
            ]
        )
        await db.commit()

        total, page_one = await query_news(db, district="khordha", page=1, page_size=1)
        assert total >= 2
        assert len(page_one) == 1

        deleted = await prune_old_news(db, retention_days=14)
        await db.commit()
        assert deleted >= 1

        remaining_old = (
            await db.execute(select(NewsArticleORM).where(NewsArticleORM.url == old_url))
        ).scalar_one_or_none()
        remaining_fresh = (
            await db.execute(select(NewsArticleORM).where(NewsArticleORM.url == fresh_url))
        ).scalar_one_or_none()
        assert remaining_old is None
        assert remaining_fresh is not None

        await db.delete(remaining_fresh)
        await db.commit()
