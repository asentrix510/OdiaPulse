"""Shared pooled HTTP client and retry helpers for upstream external APIs."""

from __future__ import annotations

import asyncio
from contextlib import asynccontextmanager
from typing import Any, AsyncIterator, Optional

import httpx

from app.config import get_settings

_REAL_ASYNC_CLIENT = httpx.AsyncClient
_shared_client: Optional[httpx.AsyncClient] = None


async def init_http_client() -> None:
    """Create the shared pooled httpx.AsyncClient on application startup."""
    global _shared_client
    if _shared_client is not None:
        return
    settings = get_settings()
    _shared_client = httpx.AsyncClient(
        timeout=httpx.Timeout(settings.http_timeout_seconds, connect=5.0),
        limits=httpx.Limits(max_connections=100, max_keepalive_connections=20),
        headers={"User-Agent": "OdiaPulse/1.0 (+https://odiapulse.local)"},
        follow_redirects=True,
    )


async def close_http_client() -> None:
    """Close the shared HTTP client pool cleanly on shutdown."""
    global _shared_client
    if _shared_client is not None:
        await _shared_client.aclose()
        _shared_client = None


@asynccontextmanager
async def acquire_http_client(httpx_mod: Any = httpx) -> AsyncIterator[httpx.AsyncClient]:
    """Yield the shared pooled client unless tests mocked AsyncClient or lifespan isn't active."""
    settings = get_settings()
    client_cls = getattr(httpx_mod, "AsyncClient", _REAL_ASYNC_CLIENT)
    if client_cls is _REAL_ASYNC_CLIENT and _shared_client is not None:
        yield _shared_client
        return

    async with client_cls(
        timeout=settings.http_timeout_seconds,
        follow_redirects=True,
    ) as ephemeral:
        yield ephemeral


async def get_with_retry(
    client: httpx.AsyncClient,
    url: str,
    *,
    params: Optional[dict[str, Any]] = None,
    headers: Optional[dict[str, str]] = None,
    retries: int = 2,
    base_delay: float = 0.25,
) -> httpx.Response:
    """Perform a GET request with exponential backoff on transient transport or 5xx errors."""
    last_exc: Optional[Exception] = None
    for attempt in range(retries + 1):
        try:
            resp = await client.get(url, params=params, headers=headers)
            if resp.status_code >= 500 and attempt < retries:
                await asyncio.sleep(base_delay * (2**attempt))
                continue
            return resp
        except (httpx.TransportError, httpx.TimeoutException) as exc:
            last_exc = exc
            if attempt < retries:
                await asyncio.sleep(base_delay * (2**attempt))
                continue
            raise
    if last_exc is not None:
        raise last_exc
    raise RuntimeError("Unexpected retry exit")
