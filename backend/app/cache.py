"""Bounded in-memory TTL cache with optional Redis backend for multi-worker deployments."""

from __future__ import annotations

import logging
import time
from collections import OrderedDict
from typing import Any, Optional, Type, TypeVar

from pydantic import BaseModel

logger = logging.getLogger("odiapulse.cache")

TModel = TypeVar("TModel", bound=BaseModel)


class CacheBackend:
    """Hybrid cache: uses Redis when REDIS_URL is connected, else bounded LRU+TTL memory."""

    def __init__(self, max_entries: int = 2048) -> None:
        self._max_entries = max_entries
        self._store: OrderedDict[str, tuple[float, Any]] = OrderedDict()
        self._redis: Optional[Any] = None

    async def init_redis(self, redis_url: str) -> None:
        """Connect async Redis client when REDIS_URL is configured; degrade gracefully on error."""
        if not redis_url:
            return
        try:
            import redis.asyncio as aioredis

            client = aioredis.from_url(
                redis_url,
                encoding="utf-8",
                decode_responses=True,
                socket_connect_timeout=2.0,
                socket_timeout=2.0,
            )
            await client.ping()
            self._redis = client
            logger.info("Connected Redis cache backend")
        except Exception as exc:
            logger.warning("Redis unavailable (%s); using bounded in-memory cache", exc)
            self._redis = None

    async def close(self) -> None:
        """Close Redis connection cleanly on shutdown."""
        if self._redis is not None:
            try:
                await self._redis.aclose()
            except Exception:
                pass
            self._redis = None

    async def ping(self) -> str:
        """Return cache status: 'memory', 'redis_ok', or 'redis_degraded'."""
        if self._redis is None:
            return "memory"
        try:
            await self._redis.ping()
            return "redis_ok"
        except Exception:
            return "redis_degraded"

    def get(self, key: str) -> Optional[Any]:
        """Return cached value from bounded local memory if present and unexpired."""
        entry = self._store.get(key)
        if entry is None:
            return None
        expires_at, value = entry
        if time.monotonic() > expires_at:
            self._store.pop(key, None)
            return None
        self._store.move_to_end(key)
        return value

    def set(self, key: str, value: Any, ttl_seconds: int) -> None:
        """Store `value` under `key`, evicting oldest key when capacity is exceeded."""
        if key in self._store:
            self._store.move_to_end(key)
        self._store[key] = (time.monotonic() + ttl_seconds, value)
        while len(self._store) > self._max_entries:
            self._store.popitem(last=False)

    def delete(self, key: str) -> None:
        self._store.pop(key, None)

    def delete_prefix(self, prefix: str) -> None:
        """Evict all local cache keys matching `prefix`."""
        for key in [k for k in self._store if k.startswith(prefix)]:
            self._store.pop(key, None)

    def clear(self) -> None:
        self._store.clear()

    async def aget_model(self, key: str, model_cls: Type[TModel]) -> Optional[TModel]:
        """Read Pydantic model from local cache or Redis."""
        local = self.get(key)
        if local is not None:
            return local
        if self._redis is None:
            return None
        try:
            raw = await self._redis.get(f"op:{key}")
            if raw:
                model = model_cls.model_validate_json(raw)
                self.set(key, model, ttl_seconds=60)
                return model
        except Exception as exc:
            logger.debug("Redis get failed for %s: %s", key, exc)
        return None

    async def aset_model(self, key: str, model: BaseModel, ttl_seconds: int) -> None:
        """Store Pydantic model in both bounded local cache and Redis."""
        self.set(key, model, ttl_seconds=ttl_seconds)
        if self._redis is not None:
            try:
                await self._redis.set(f"op:{key}", model.model_dump_json(), ex=ttl_seconds)
            except Exception as exc:
                logger.debug("Redis set failed for %s: %s", key, exc)

    async def incr_window(self, key: str, window_seconds: int) -> Optional[int]:
        """Increment a rate-limit counter in Redis; returns None if Redis is inactive."""
        if self._redis is None:
            return None
        try:
            full_key = f"op:{key}"
            pipe = self._redis.pipeline()
            pipe.incr(full_key)
            pipe.expire(full_key, window_seconds, nx=True)
            results = await pipe.execute()
            return int(results[0])
        except Exception as exc:
            logger.debug("Redis rate-limit incr failed: %s", exc)
            return None


cache = CacheBackend(max_entries=2048)
