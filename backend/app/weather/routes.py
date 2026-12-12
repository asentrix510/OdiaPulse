"""Weather & Environmental Alert API routes."""

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Query

from app.weather.schemas import WeatherResponse
from app.weather.services import get_weather_for_district

router = APIRouter(prefix="/weather", tags=["Weather & Environmental Info"])


@router.get("", response_model=WeatherResponse)
async def get_weather(
    district: Optional[str] = Query(default=None, description="Odisha district slug (defaults to Khordha)"),
) -> WeatherResponse:
    """Get current weather, 24h hourly, 7-day forecast, AQI, and Odisha weather alerts."""
    return await get_weather_for_district(district)
