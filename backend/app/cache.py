"""Lightweight in-memory TTL cache (can be swapped for Redis later)."""

from __future__ import annotations

import time
from typing import Any, Optional


class TTLCache:
    """Stores key-value pairs with an expiration deadline using monotonic time."""

    def __init__(self) -> None:
        self._store: dict[str, tuple[float, Any]] = {}

    def get(self, key: str) -> Optional[Any]:
        """Return cached value if present and unexpired, otherwise None."""
        entry = self._store.get(key)
        if entry is None:
            return None
        expires_at, value = entry
        if time.monotonic() > expires_at:
            self._store.pop(key, None)
            return None
        return value

    def set(self, key: str, value: Any, ttl_seconds: int) -> None:
        """Cache `value` under `key` for `ttl_seconds`."""
        self._store[key] = (time.monotonic() + ttl_seconds, value)

    def delete(self, key: str) -> None:
        """Remove a key if it exists."""
        self._store.pop(key, None)

    def clear(self) -> None:
        """Clear all cached entries."""
        self._store.clear()


cache = TTLCache()
