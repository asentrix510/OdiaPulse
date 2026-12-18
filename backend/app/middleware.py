"""Production ASGI middlewares: request-ID tracing, security headers, and rate limiting."""

from __future__ import annotations

import logging
import os
import re
import time
import uuid
from collections import defaultdict, deque
from typing import Callable, Deque, Dict, Tuple

from fastapi import Request, Response
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

from app.cache import cache
from app.config import get_settings
from app.logging_config import request_id_ctx

logger = logging.getLogger("odiapulse.http")
_SAFE_REQ_ID_RE = re.compile(r"^[A-Za-z0-9._-]{1,64}$")

# Bounded sliding-window bucket store (evicts oldest IP key if > 10,000 active clients)
_RATE_BUCKETS: Dict[str, Deque[float]] = defaultdict(deque)
_MAX_TRACKED_CLIENTS = 10_000


def clear_rate_limit_state() -> None:
    """Reset in-memory rate-limit counters (used between unit tests)."""
    _RATE_BUCKETS.clear()


def extract_client_ip(request: Request, trust_proxy_headers: bool) -> str:
    """Read client IP safely, trusting X-Forwarded-For only behind a configured proxy."""
    if trust_proxy_headers:
        xff = request.headers.get("x-forwarded-for", "")
        if xff:
            first_hop = xff.split(",")[0].strip()
            if first_hop:
                return first_hop[:64]
    return request.client.host if request.client else "unknown"


class RequestContextMiddleware(BaseHTTPMiddleware):
    """Assign X-Request-ID, time every request, and emit structured access logs."""

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        incoming_id = (request.headers.get("x-request-id") or "").strip()
        req_id = incoming_id if _SAFE_REQ_ID_RE.match(incoming_id) else uuid.uuid4().hex
        token = request_id_ctx.set(req_id)

        settings = get_settings()
        client_ip = extract_client_ip(request, settings.trust_proxy_headers)
        started = time.perf_counter()

        try:
            response = await call_next(request)
        except Exception:
            duration_ms = round((time.perf_counter() - started) * 1000, 2)
            logger.exception(
                "Unhandled request error",
                extra={
                    "method": request.method,
                    "path": request.url.path,
                    "status_code": 500,
                    "duration_ms": duration_ms,
                    "client_ip": client_ip,
                },
            )
            request_id_ctx.reset(token)
            raise

        duration_ms = round((time.perf_counter() - started) * 1000, 2)
        response.headers["X-Request-ID"] = req_id
        response.headers["X-Process-Time-Ms"] = str(duration_ms)

        if not request.url.path.endswith("/health/live"):
            logger.info(
                "%s %s -> %d (%.2fms)",
                request.method,
                request.url.path,
                response.status_code,
                duration_ms,
                extra={
                    "method": request.method,
                    "path": request.url.path,
                    "status_code": response.status_code,
                    "duration_ms": duration_ms,
                    "client_ip": client_ip,
                },
            )

        request_id_ctx.reset(token)
        return response


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Attach standard HTTP security headers to every API response."""

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        response = await call_next(request)
        settings = get_settings()

        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        response.headers.setdefault(
            "Permissions-Policy", "geolocation=(), camera=(), microphone=()"
        )
        if settings.environment == "production":
            response.headers.setdefault(
                "Strict-Transport-Security", "max-age=31536000; includeSubDomains"
            )
        if request.url.path.startswith(f"{settings.api_prefix}/notifications"):
            response.headers.setdefault("Cache-Control", "no-store")
        elif (
            request.method == "GET"
            and response.status_code == 200
            and request.url.path.startswith(settings.api_prefix)
            and not request.url.path.startswith(f"{settings.api_prefix}/health")
        ):
            response.headers.setdefault(
                "Cache-Control", "public, max-age=60, stale-while-revalidate=300"
            )
        return response


async def _check_rate_limit(key: str, limit: int, window_seconds: int) -> Tuple[bool, int, int]:
    """Check sliding window quota via Redis in multi-worker mode, else bounded in-memory buckets."""
    if int(os.environ.get("WEB_CONCURRENCY", "1") or "1") > 1:
        redis_count = await cache.incr_window(f"rl:{key}", window_seconds)
        if redis_count is not None:
            allowed = redis_count <= limit
            remaining = max(0, limit - redis_count)
            return allowed, remaining, window_seconds

    now = time.monotonic()
    cutoff = now - window_seconds

    if len(_RATE_BUCKETS) > _MAX_TRACKED_CLIENTS and key not in _RATE_BUCKETS:
        oldest_key = next(iter(_RATE_BUCKETS))
        _RATE_BUCKETS.pop(oldest_key, None)

    bucket = _RATE_BUCKETS[key]
    while bucket and bucket[0] <= cutoff:
        bucket.popleft()

    if len(bucket) >= limit:
        retry_after = max(1, int(bucket[0] + window_seconds - now) + 1)
        return False, 0, retry_after

    bucket.append(now)
    remaining = max(0, limit - len(bucket))
    return True, remaining, 0


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Per-IP sliding-window rate limiter protecting public API endpoints."""

    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        settings = get_settings()
        if not settings.rate_limit_enabled or request.method == "OPTIONS":
            return await call_next(request)

        path = request.url.path
        if path == "/" or path.startswith(f"{settings.api_prefix}/health"):
            return await call_next(request)

        client_ip = extract_client_ip(request, settings.trust_proxy_headers)
        allowed, remaining, retry_after = await _check_rate_limit(
            client_ip,
            settings.rate_limit_requests,
            settings.rate_limit_window_seconds,
        )

        if not allowed:
            return JSONResponse(
                status_code=429,
                content={
                    "error": "rate_limit_exceeded",
                    "detail": "Too many requests. Please slow down.",
                    "retry_after": retry_after,
                    "request_id": request_id_ctx.get("-"),
                },
                headers={
                    "Retry-After": str(retry_after),
                    "X-RateLimit-Limit": str(settings.rate_limit_requests),
                    "X-RateLimit-Remaining": "0",
                },
            )

        response = await call_next(request)
        response.headers["X-RateLimit-Limit"] = str(settings.rate_limit_requests)
        response.headers["X-RateLimit-Remaining"] = str(remaining)
        return response
