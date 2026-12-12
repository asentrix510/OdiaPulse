"""Tests for Odisha Utility Hub endpoints."""

from unittest.mock import patch

from httpx import AsyncClient


async def test_schemes_and_helplines(client: AsyncClient) -> None:
    schemes = await client.get("/api/v1/utilities/schemes")
    assert schemes.status_code == 200
    assert any(s["slug"] == "subhadra-yojana" for s in schemes.json())

    women = await client.get("/api/v1/utilities/schemes", params={"category": "women_welfare"})
    assert women.status_code == 200
    assert all(s["category"] == "women_welfare" for s in women.json())

    helplines = await client.get("/api/v1/utilities/helplines")
    assert helplines.status_code == 200
    assert any(h["number"] == "181" for h in helplines.json())


async def test_utilities_overview_offline_currency_fallback(client: AsyncClient) -> None:
    with patch("app.utilities.services.httpx.AsyncClient", side_effect=RuntimeError("offline")):
        resp = await client.get("/api/v1/utilities/overview", params={"district": "cuttack"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["district_slug"] == "cuttack"
    assert data["currency"]["is_fallback"] is True
    assert len(data["schemes"]) >= 5
    assert len(data["helplines"]) >= 5
