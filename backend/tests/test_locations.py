"""Tests for Odisha 30-district catalog and coordinate resolution endpoints."""

from unittest.mock import patch

from httpx import AsyncClient


async def test_list_all_30_districts(client: AsyncClient) -> None:
    resp = await client.get("/api/v1/locations/districts")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] == 30
    assert len(data["districts"]) == 30


async def test_filter_and_search_districts(client: AsyncClient) -> None:
    resp = await client.get("/api/v1/locations/districts", params={"q": "Rourkela"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] == 1
    assert data["districts"][0]["slug"] == "sundargarh"
    assert data["districts"][0]["name"]["od"] == "ସୁନ୍ଦରଗଡ଼"


async def test_get_single_district_and_404(client: AsyncClient) -> None:
    puri = await client.get("/api/v1/locations/districts/puri")
    assert puri.status_code == 200
    assert puri.json()["name"]["en"] == "Puri"
    assert puri.json()["name"]["od"] == "ପୁରୀ"

    missing = await client.get("/api/v1/locations/districts/unknown-city")
    assert missing.status_code == 404


async def test_resolve_coordinates_fallback(client: AsyncClient) -> None:
    # Mock httpx.AsyncClient inside location.services to test deterministic offline fallback
    with patch("app.location.services.httpx.AsyncClient", side_effect=RuntimeError("offline")):
        resp = await client.get(
            "/api/v1/locations/resolve", params={"lat": 20.2961, "lon": 85.8245}
        )
    assert resp.status_code == 200
    data = resp.json()
    assert data["district"]["slug"] == "khordha"
    assert data["in_odisha"] is True
    assert data["source"] == "haversine_odisha"


async def test_resolve_rejects_invalid_coordinates(client: AsyncClient) -> None:
    resp = await client.get("/api/v1/locations/resolve", params={"lat": 120.0, "lon": 85.0})
    assert resp.status_code == 422
