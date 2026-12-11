"""Tests for Festivals & Cultural Observances endpoints (including multi-day Tithi windows)."""

from httpx import AsyncClient


async def test_list_and_filter_festivals(client: AsyncClient) -> None:
    resp = await client.get("/api/v1/festivals")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] == 28

    western = await client.get("/api/v1/festivals", params={"region": "western"})
    assert western.status_code == 200
    assert any(item["slug"] == "nuakhai" for item in western.json()["items"])

    odia_search = await client.get("/api/v1/festivals", params={"q": "ରଜ"})
    assert odia_search.status_code == 200
    assert any(item["slug"] == "raja-parba" for item in odia_search.json()["items"])


async def test_festival_detail_and_404(client: AsyncClient) -> None:
    resp = await client.get("/api/v1/festivals/rath-yatra")
    assert resp.status_code == 200
    detail = resp.json()
    assert detail["name"]["od"] == "ରଥଯାତ୍ରା"
    assert len(detail["traditional_food"]["od"]) >= 1
    assert len(detail["related_festivals"]) >= 1
    assert len(detail["upcoming_dates"]) >= 1
    assert detail["upcoming_dates"][0]["tithi_window"] is not None

    purnima = await client.get("/api/v1/festivals/purnima")
    assert purnima.status_code == 200
    assert len(purnima.json()["upcoming_dates"]) >= 3

    missing = await client.get("/api/v1/festivals/unknown-festival")
    assert missing.status_code == 404


async def test_upcoming_observances_and_tithi_window_2027(client: AsyncClient) -> None:
    resp = await client.get(
        "/api/v1/festivals/upcoming",
        params={"from_date": "2027-08-12", "days": 10},
    )
    assert resp.status_code == 200
    items = resp.json()["items"]

    # Pradosha should not duplicate across consecutive sunrises
    pradosha_items = [i for i in items if i["slug"] == "pradosha"]
    assert len(pradosha_items) == 1

    gamha = next(i for i in items if i["slug"] == "gamha-purnima")
    assert gamha["event_date"] == "2027-08-17"
    assert gamha["tithi_window"]["tithi"]["en"] == "Purnima"
    assert "IST" in gamha["tithi_window"]["display"]["en"]
    assert "ପୂର୍ଣ୍ଣିମା" in gamha["tithi_window"]["display"]["od"]
