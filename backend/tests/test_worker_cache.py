"""Tests for Step 5 bounded LRU cache and distributed scheduler lease locking."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

from app.cache import CacheBackend
from app.database.models import SchedulerLeaseORM
from app.database.session import AsyncSessionLocal
from app.scheduler import try_acquire_lease


def test_bounded_cache_lru_eviction() -> None:
    c = CacheBackend(max_entries=2)
    c.set("a", 1, ttl_seconds=60)
    c.set("b", 2, ttl_seconds=60)
    assert c.get("a") == 1  # touches 'a', making 'b' least-recently used
    c.set("c", 3, ttl_seconds=60)
    assert c.get("b") is None
    assert c.get("a") == 1
    assert c.get("c") == 3


def test_cache_delete_prefix_only_removes_matching_keys() -> None:
    c = CacheBackend(max_entries=8)
    c.set("news:1", "x", ttl_seconds=60)
    c.set("news:2", "y", ttl_seconds=60)
    c.set("weather:1", "z", ttl_seconds=60)
    c.delete_prefix("news:")
    assert c.get("news:1") is None
    assert c.get("news:2") is None
    assert c.get("weather:1") == "z"


async def test_scheduler_lease_prevents_duplicate_worker_execution() -> None:
    async with AsyncSessionLocal() as db:
        first = await try_acquire_lease(db, "step5_job", ttl_seconds=120, owner_id="worker-1")
        assert first is True

        second = await try_acquire_lease(db, "step5_job", ttl_seconds=120, owner_id="worker-2")
        assert second is False

        row = await db.get(SchedulerLeaseORM, "step5_job")
        assert row is not None
        row.expires_at = datetime.now(timezone.utc) - timedelta(seconds=5)
        await db.commit()

        takeover = await try_acquire_lease(db, "step5_job", ttl_seconds=120, owner_id="worker-2")
        assert takeover is True
