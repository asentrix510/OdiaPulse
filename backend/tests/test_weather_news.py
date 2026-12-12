"""Tests for Weather, Odisha Alerts, and News Aggregation endpoints."""

from unittest.mock import patch

from httpx import AsyncClient

from app.common import BilingualText
from app.weather.schemas import CurrentWeather, DailyForecastItem
from app.weather.services import _derive_odisha_alerts


async def test_weather_offline_fallback(client: AsyncClient) -> None:
    with patch("app.weather.services.httpx.AsyncClient", side_effect=RuntimeError("offline")):
        resp = await client.get("/api/v1/weather", params={"district": "sambalpur"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["district_slug"] == "sambalpur"
    assert data["is_fallback"] is True
    assert data["current"]["sunrise"] is not None
    assert data["current"]["condition"]["od"]


def test_odisha_severe_weather_alerts() -> None:
    cur = CurrentWeather(
        temperature_c=44.5,
        feels_like_c=47.0,
        humidity_percent=25,
        wind_speed_kmh=65.0,
        rain_probability=10,
        weather_code=0,
        condition=BilingualText(en="Clear sky", od="ନିର୍ମଳ ଆକାଶ"),
    )
    daily = [
        DailyForecastItem(
            date="2026-05-15",
            temp_max_c=44.8,
            temp_min_c=30.0,
            rain_probability=10,
            precipitation_mm=0.0,
            wind_speed_max_kmh=65.0,
            weather_code=0,
            condition=BilingualText(en="Clear sky", od="ନିର୍ମଳ ଆକାଶ"),
        )
    ]
    alerts = _derive_odisha_alerts(cur, daily)
    alert_types = {a.alert_type for a in alerts}
    assert "heatwave" in alert_types
    assert "cyclone_wind" in alert_types


async def test_news_listing_and_filters(client: AsyncClient) -> None:
    resp = await client.get("/api/v1/news")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] >= 3
    assert len(data["categories"]) == 8

    puri_resp = await client.get("/api/v1/news", params={"district": "puri"})
    assert puri_resp.status_code == 200
    assert all(
        a["district_slug"] in ("puri", None) for a in puri_resp.json()["articles"]
    )

    search_resp = await client.get("/api/v1/news", params={"q": "Krushi"})
    assert search_resp.status_code == 200
    assert search_resp.json()["total"] >= 1


def test_national_feed_stays_national_without_odisha_context() -> None:
    from app.news.feeds import categorize_article, detect_district_slug

    # Even if national article mentions school/government, it must stay "national"
    cat = categorize_article(
        "Union Cabinet approves new school education policy in Delhi",
        "Ministry of Education released guidelines.",
        "national",
        source_name="The Hindu - National",
    )
    assert cat == "national"
    assert detect_district_slug("Srimandir chariot rituals draw crowds", "") == "puri"
