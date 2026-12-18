"""Tests for Step 3 security controls: admin key guard and per-IP rate limiting."""

from __future__ import annotations

from unittest.mock import AsyncMock, patch

import pytest
from httpx import AsyncClient

from app.config import Settings, get_settings
from app.middleware import clear_rate_limit_state


def test_settings_normalizes_postgres_url_and_cors_slashes() -> None:
    s1 = Settings(
        database_url="postgres://user:pass@ep-demo.neon.tech/neondb?sslmode=require",
        cors_origins="https://odiapulse.vercel.app/, http://localhost:5173 ",
    )
    assert s1.database_url.startswith("postgresql+psycopg://user:pass@")
    assert s1.cors_origin_list == [
        "https://odiapulse.vercel.app",
        "http://localhost:5173",
    ]

    s2 = Settings(database_url="postgresql://user:pass@db.supabase.co:5432/postgres")
    assert s2.database_url == "postgresql+psycopg://user:pass@db.supabase.co:5432/postgres"

    s3 = Settings(vapid_private_key="'-----BEGIN PRIVATE KEY-----\\nABC\\n-----END PRIVATE KEY-----'")
    assert s3.vapid_private_key == "-----BEGIN PRIVATE KEY-----\nABC\n-----END PRIVATE KEY-----"


async def test_admin_key_protects_news_refresh(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setenv("ADMIN_API_KEY", "my-secret-admin-key")
    get_settings.cache_clear()
    try:
        missing = await client.post("/api/v1/news/refresh")
        assert missing.status_code == 401

        wrong = await client.post("/api/v1/news/refresh", headers={"X-Admin-Key": "wrong"})
        assert wrong.status_code == 401

        with patch("app.news.routes.refresh_news_feeds", new=AsyncMock(return_value=3)):
            ok = await client.post(
                "/api/v1/news/refresh", headers={"X-Admin-Key": "my-secret-admin-key"}
            )
        assert ok.status_code == 200
        assert ok.json() == {"status": "ok", "new_articles": 3}
    finally:
        monkeypatch.delenv("ADMIN_API_KEY", raising=False)
        get_settings.cache_clear()


async def test_production_blocks_refresh_if_admin_key_unset(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setenv("ENVIRONMENT", "production")
    monkeypatch.setenv("ADMIN_API_KEY", "")
    get_settings.cache_clear()
    try:
        resp = await client.post("/api/v1/news/refresh")
        assert resp.status_code == 403
    finally:
        monkeypatch.delenv("ENVIRONMENT", raising=False)
        monkeypatch.delenv("ADMIN_API_KEY", raising=False)
        get_settings.cache_clear()


async def test_rate_limit_enforces_quota_and_exempts_health(
    client: AsyncClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    monkeypatch.setenv("RATE_LIMIT_REQUESTS", "2")
    monkeypatch.setenv("RATE_LIMIT_WINDOW_SECONDS", "60")
    get_settings.cache_clear()
    clear_rate_limit_state()
    try:
        r1 = await client.get("/api/v1/locations/districts")
        assert r1.status_code == 200
        assert r1.headers["X-RateLimit-Limit"] == "2"
        assert r1.headers["X-RateLimit-Remaining"] == "1"

        r2 = await client.get("/api/v1/locations/districts")
        assert r2.status_code == 200
        assert r2.headers["X-RateLimit-Remaining"] == "0"

        r3 = await client.get("/api/v1/locations/districts")
        assert r3.status_code == 429
        assert "Retry-After" in r3.headers
        assert r3.json()["error"] == "rate_limit_exceeded"
        assert r3.headers["X-Content-Type-Options"] == "nosniff"

        # Health endpoints must still respond even when caller IP is rate-limited
        live = await client.get("/api/v1/health/live")
        assert live.status_code == 200
    finally:
        monkeypatch.delenv("RATE_LIMIT_REQUESTS", raising=False)
        monkeypatch.delenv("RATE_LIMIT_WINDOW_SECONDS", raising=False)
        get_settings.cache_clear()
        clear_rate_limit_state()
