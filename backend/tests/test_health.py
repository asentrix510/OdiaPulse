"""Tests for root and health endpoints."""

from httpx import AsyncClient


async def test_root_endpoint(client: AsyncClient) -> None:
    resp = await client.get("/")
    assert resp.status_code == 200
    data = resp.json()
    assert data["name"] == "OdiaPulse API"
    assert data["health"] == "/api/v1/health"


async def test_health_endpoint(client: AsyncClient) -> None:
    resp = await client.get("/api/v1/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert data["database"] == "ok"
    assert data["version"] == "1.0.0"


async def test_liveness_readiness_and_security_headers(client: AsyncClient) -> None:
    live = await client.get("/api/v1/health/live")
    assert live.status_code == 200
    assert live.json() == {"status": "alive"}
    assert live.headers["X-Content-Type-Options"] == "nosniff"
    assert live.headers["X-Frame-Options"] == "DENY"
    assert "X-Request-ID" in live.headers

    ready = await client.get("/api/v1/health/ready", headers={"X-Request-ID": "step2-check"})
    assert ready.status_code == 200
    assert ready.json() == {"status": "ready", "database": "ok", "cache": "memory"}
    assert ready.headers["X-Request-ID"] == "step2-check"

    vapid = await client.get("/api/v1/notifications/vapid-public-key")
    assert vapid.status_code == 200
    assert vapid.headers.get("Cache-Control") == "no-store"
