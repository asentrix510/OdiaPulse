"""Pydantic schemas for Weather, Air Quality, and Odisha Disaster Alerts."""

from __future__ import annotations

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel

from app.common import BilingualText


class WeatherAlert(BaseModel):
    """Severe weather or disaster warning clearly separated from normal forecasts."""

    alert_type: str  # heatwave | heavy_rainfall | cyclone_wind | thunderstorm
    severity: str  # advisory | watch | warning
    title: BilingualText
    description: BilingualText


class CurrentWeather(BaseModel):
    """Current local weather conditions."""

    temperature_c: float
    feels_like_c: float
    humidity_percent: int
    wind_speed_kmh: float
    rain_probability: int
    weather_code: int
    condition: BilingualText
    sunrise: Optional[str] = None
    sunset: Optional[str] = None


class HourlyForecastItem(BaseModel):
    """One hourly forecast slot."""

    time: str
    temperature_c: float
    rain_probability: int
    weather_code: int
    condition: BilingualText


class DailyForecastItem(BaseModel):
    """One day inside the 7-day forecast."""

    date: str
    temp_max_c: float
    temp_min_c: float
    rain_probability: int
    precipitation_mm: float
    wind_speed_max_kmh: float
    weather_code: int
    condition: BilingualText


class AirQualityInfo(BaseModel):
    """Current US AQI and particulate matter metrics."""

    us_aqi: Optional[int] = None
    pm2_5: Optional[float] = None
    pm10: Optional[float] = None
    category: BilingualText


class WeatherResponse(BaseModel):
    """Complete locality-based weather, AQI, and disaster alert response."""

    district_slug: str
    district_name: BilingualText
    updated_at: datetime
    source: str
    is_fallback: bool = False
    current: CurrentWeather
    air_quality: Optional[AirQualityInfo] = None
    alerts: List[WeatherAlert] = []
    hourly: List[HourlyForecastItem] = []
    daily: List[DailyForecastItem] = []
