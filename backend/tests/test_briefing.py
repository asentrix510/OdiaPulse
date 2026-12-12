"""End-to-end integration tests for the Daily Briefing dashboard endpoint."""

from datetime import datetime, timezone
from unittest.mock import AsyncMock, patch

from httpx import AsyncClient

from app.common import BilingualText
from app.weather.schemas import CurrentWeather, WeatherResponse


async def test_daily_briefing_aggregation_2027_rakhi_purnima(client: AsyncClient) -> None:
    mock_weather = WeatherResponse(
        district_slug="puri",
        district_name=BilingualText(en="Puri", od="ପୁରୀ"),
        updated_at=datetime.now(timezone.utc),
        source="mock",
        is_fallback=False,
        current=CurrentWeather(
            temperature_c=31.2,
            feels_like_c=35.0,
            humidity_percent=74,
            wind_speed_kmh=14.0,
            rain_probability=40,
            weather_code=2,
            condition=BilingualText(en="Partly cloudy", od="ଆଂଶିକ ମେଘୁଆ"),
        ),
        alerts=[],
        hourly=[],
        daily=[],
    )

    with patch(
        "app.briefing.services.get_weather_for_district",
        new=AsyncMock(return_value=mock_weather),
    ):
        resp = await client.get(
            "/api/v1/briefing/today",
            params={"district": "puri", "target_date": "2027-08-17"},
        )

    assert resp.status_code == 200
    data = resp.json()
    assert data["district_slug"] == "puri"
    assert data["greeting"]["en"]
    assert data["greeting"]["od"]
    assert data["panjika"]["tithi"]["en"] == "Purnima"
    assert data["panjika"]["tithi_window"] is not None
    assert data["next_observance"]["slug"] == "gamha-purnima"
    assert data["next_observance"]["tithi_window"] is not None
    assert data["weather"]["temperature_c"] == 31.2
    assert len(data["headlines"]) >= 1
    assert data["cultural_highlight"]["title"]["en"]
    assert data["cultural_highlight"]["title"]["od"]
