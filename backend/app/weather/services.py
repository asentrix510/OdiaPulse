"""Weather & Air Quality service powered by Open-Meteo with TTL caching and Odisha alert rules."""

from __future__ import annotations

import asyncio
import logging
from datetime import datetime
from typing import Dict, List, Optional, Tuple

import httpx

from app.cache import cache
from app.calendar.engine.astronomy import IST, compute_sunrise_sunset
from app.common import BilingualText
from app.config import get_settings
from app.http_client import acquire_http_client, get_with_retry
from app.location.services import get_district_or_default

logger = logging.getLogger("odiapulse.weather")
_WEATHER_LOCKS: Dict[str, asyncio.Lock] = {}
from app.weather.schemas import (
    AirQualityInfo,
    CurrentWeather,
    DailyForecastItem,
    HourlyForecastItem,
    WeatherAlert,
    WeatherResponse,
)

# WMO Weather interpretation codes mapped to English & Odia
WMO_CONDITIONS: Dict[int, Tuple[str, str]] = {
    0: ("Clear sky", "ନିର୍ମଳ ଆକାଶ"),
    1: ("Mainly clear", "ପ୍ରାୟତଃ ନିର୍ମଳ"),
    2: ("Partly cloudy", "ଆଂଶିକ ମେଘୁଆ"),
    3: ("Overcast", "ମେଘାଚ୍ଛନ୍ନ"),
    45: ("Foggy", "କୁହୁଡ଼ିଆ"),
    48: ("Dense fog", "ଘନ କୁହୁଡ଼ି"),
    51: ("Light drizzle", "ଝିପିଝିପି ବର୍ଷା"),
    53: ("Moderate drizzle", "ମଧ୍ୟମ ଝିପିଝିପି ବର୍ଷା"),
    55: ("Dense drizzle", "ଘନ ଝିପିଝିପି ବର୍ଷା"),
    61: ("Light rain", "ହାଲୁକା ବର୍ଷା"),
    63: ("Moderate rain", "ମଧ୍ୟମ ବର୍ଷା"),
    65: ("Heavy rain", "ପ୍ରବଳ ବର୍ଷା"),
    71: ("Light snow", "ହାଲୁକା ତୁଷାର"),
    80: ("Light rain showers", "ହାଲୁକା ବର୍ଷା ଝଡ଼ି"),
    81: ("Moderate showers", "ମଧ୍ୟମ ବର୍ଷା ଝଡ଼ି"),
    82: ("Violent rain showers", "ପ୍ରବଳ ବର୍ଷା ଝଡ଼ି"),
    95: ("Thunderstorm", "ବଜ୍ରପାତ ସହ ବର୍ଷା"),
    96: ("Thunderstorm with hail", "କୁଆପଥର ଓ ବଜ୍ରପାତ"),
    99: ("Severe thunderstorm", "ଭୀଷଣ କାଳବୈଶାଖୀ / ବଜ୍ରପାତ"),
}


def _wmo_text(code: int) -> BilingualText:
    en, od = WMO_CONDITIONS.get(code, ("Partly cloudy", "ଆଂଶିକ ମେଘୁଆ"))
    return BilingualText(en=en, od=od)


def _aqi_category(aqi: Optional[int]) -> BilingualText:
    if aqi is None:
        return BilingualText(en="Unavailable", od="ଉପଲବ୍ଧ ନାହିଁ")
    if aqi <= 50:
        return BilingualText(en="Good", od="ଉତ୍ତମ")
    if aqi <= 100:
        return BilingualText(en="Moderate", od="ମଧ୍ୟମ")
    if aqi <= 150:
        return BilingualText(en="Sensitive Groups", od="ସମ୍ବେଦନଶୀଳ")
    if aqi <= 200:
        return BilingualText(en="Unhealthy", od="ଅସ୍ୱାସ୍ଥ୍ୟକର")
    return BilingualText(en="Very Unhealthy", od="ଅତ୍ୟନ୍ତ ଅସ୍ୱାସ୍ଥ୍ୟକର")


def _derive_odisha_alerts(
    current: CurrentWeather, daily: List[DailyForecastItem]
) -> List[WeatherAlert]:
    """Generate rule-based Odisha weather warnings (heatwave, cyclonic wind, heavy rain)."""
    alerts: List[WeatherAlert] = []
    today_max = daily[0].temp_max_c if daily else current.temperature_c
    today_rain = daily[0].precipitation_mm if daily else 0.0
    max_wind = max([current.wind_speed_kmh] + [d.wind_speed_max_kmh for d in daily[:2]])

    if today_max >= 44.0:
        alerts.append(
            WeatherAlert(
                alert_type="heatwave",
                severity="warning",
                title=BilingualText(en="Severe Heatwave Alert", od="ତୀବ୍ର ଗ୍ରୀଷ୍ମ ପ୍ରବାହ ସତର୍କତା"),
                description=BilingualText(
                    en=f"Peak temperature near {today_max:.1f}°C. Avoid midday sun and stay hydrated.",
                    od=f"ତାପମାତ୍ରା {today_max:.1f}°C ପାଖାପାଖି ରହିବ। ଖରାବେଳେ ବାହାରକୁ ଯିବାରୁ ବିରତ ରୁହନ୍ତୁ।",
                ),
            )
        )
    elif today_max >= 40.0:
        alerts.append(
            WeatherAlert(
                alert_type="heatwave",
                severity="watch",
                title=BilingualText(en="Heatwave Advisory", od="ଗ୍ରୀଷ୍ମ ପ୍ରବାହ ସୂଚନା"),
                description=BilingualText(
                    en=f"High daytime temperature around {today_max:.1f}°C expected.",
                    od=f"ଦିନର ସର୍ବୋଚ୍ଚ ତାପମାତ୍ରା ପ୍ରାୟ {today_max:.1f}°C ରହିବା ସମ୍ଭାବନା ଅଛି।",
                ),
            )
        )

    if max_wind >= 60.0:
        alerts.append(
            WeatherAlert(
                alert_type="cyclone_wind",
                severity="warning",
                title=BilingualText(en="High Wind / Cyclonic Gust Alert", od="ପ୍ରବଳ ପବନ / ବାତ୍ୟା ସତର୍କତା"),
                description=BilingualText(
                    en=f"Strong winds up to {max_wind:.0f} km/h forecast. Secure loose outdoor items.",
                    od=f"ଘଣ୍ଟାପ୍ରତି {max_wind:.0f} କିମି ବେଗରେ ପବନ ବହିବା ସମ୍ଭାବନା। ସୁରକ୍ଷିତ ସ୍ଥାନରେ ରୁହନ୍ତୁ।",
                ),
            )
        )

    if today_rain >= 65.0 or current.weather_code in (65, 82):
        alerts.append(
            WeatherAlert(
                alert_type="heavy_rainfall",
                severity="warning",
                title=BilingualText(en="Heavy Rainfall Alert", od="ପ୍ରବଳ ବର୍ଷା ସତର୍କତା"),
                description=BilingualText(
                    en="Heavy rainfall expected in the locality. Watch for waterlogging.",
                    od="ଅଞ୍ଚଳରେ ପ୍ରବଳ ବର୍ଷା ସମ୍ଭାବନା ରହିଛି। ସତର୍କ ରୁହନ୍ତୁ।",
                ),
            )
        )
    elif current.weather_code in (95, 96, 99) or any(
        d.weather_code in (95, 96, 99) for d in daily[:1]
    ):
        alerts.append(
            WeatherAlert(
                alert_type="thunderstorm",
                severity="watch",
                title=BilingualText(en="Thunderstorm / Kalabaisakhi Watch", od="ବଜ୍ରପାତ ଓ କାଳବୈଶାଖୀ ସତର୍କତା"),
                description=BilingualText(
                    en="Thunderstorm activity possible today. Stay indoors during lightning.",
                    od="ଆଜି ବଜ୍ରପାତ ସହ ବର୍ଷା ସମ୍ଭାବନା। ବିଜୁଳି ସମୟରେ ଘର ଭିତରେ ରୁହନ୍ତୁ।",
                ),
            )
        )
    return alerts


def _build_fallback_weather(
    district_slug: str, district_en: str, district_od: str, lat: float, lon: float
) -> WeatherResponse:
    now_ist = datetime.now(IST)
    sunrise_dt, sunset_dt = compute_sunrise_sunset(now_ist.date(), lat, lon)
    current = CurrentWeather(
        temperature_c=27.0,
        feels_like_c=28.0,
        humidity_percent=65,
        wind_speed_kmh=10.0,
        rain_probability=10,
        weather_code=1,
        condition=_wmo_text(1),
        sunrise=sunrise_dt.strftime("%H:%M"),
        sunset=sunset_dt.strftime("%H:%M"),
    )
    return WeatherResponse(
        district_slug=district_slug,
        district_name=BilingualText(en=district_en, od=district_od),
        updated_at=now_ist,
        source="fallback_estimated",
        is_fallback=True,
        current=current,
        air_quality=AirQualityInfo(category=BilingualText(en="Unavailable", od="ଉପଲବ୍ଧ ନାହିଁ")),
        alerts=[],
        hourly=[],
        daily=[],
    )


async def get_weather_for_district(district_slug: Optional[str] = None) -> WeatherResponse:
    """Fetch and cache 24h hourly + 7-day + AQI weather for an Odisha district."""
    settings = get_settings()
    district = get_district_or_default(district_slug)
    cache_key = f"weather:{district.slug}"
    cached = await cache.aget_model(cache_key, WeatherResponse)
    if cached is not None:
        return cached

    lock = _WEATHER_LOCKS.setdefault(district.slug, asyncio.Lock())
    async with lock:
        cached_again = await cache.aget_model(cache_key, WeatherResponse)
        if cached_again is not None:
            return cached_again

        now_ist = datetime.now(IST)
        sunrise_dt, sunset_dt = compute_sunrise_sunset(now_ist.date(), district.lat, district.lon)

        try:
            async with acquire_http_client(httpx) as client:
                fc_res, aq_res = await asyncio.gather(
                    get_with_retry(
                        client,
                        "https://api.open-meteo.com/v1/forecast",
                        params={
                            "latitude": district.lat,
                            "longitude": district.lon,
                            "current": "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
                            "hourly": "temperature_2m,precipitation_probability,weather_code",
                            "daily": "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max",
                            "timezone": "Asia/Kolkata",
                            "forecast_days": 7,
                        },
                    ),
                    get_with_retry(
                        client,
                        "https://air-quality-api.open-meteo.com/v1/air-quality",
                        params={
                            "latitude": district.lat,
                            "longitude": district.lon,
                            "current": "us_aqi,pm10,pm2_5",
                            "timezone": "Asia/Kolkata",
                        },
                        retries=1,
                    ),
                    return_exceptions=True,
                )

                if isinstance(fc_res, BaseException):
                    raise fc_res
                fc_res.raise_for_status()
                fc = fc_res.json()

                aqi_data: Optional[AirQualityInfo] = None
                if isinstance(aq_res, BaseException):
                    logger.debug("AQI fetch failed for %s: %s", district.slug, aq_res)
                elif aq_res.status_code == 200:
                    aq_cur = aq_res.json().get("current", {})
                    us_aqi = aq_cur.get("us_aqi")
                    aqi_data = AirQualityInfo(
                        us_aqi=int(us_aqi) if us_aqi is not None else None,
                        pm2_5=aq_cur.get("pm2_5"),
                        pm10=aq_cur.get("pm10"),
                        category=_aqi_category(int(us_aqi) if us_aqi is not None else None),
                    )

            cur_raw = fc.get("current", {})
            hourly_raw = fc.get("hourly", {})
            daily_raw = fc.get("daily", {})

            h_times = hourly_raw.get("time", [])
            h_temps = hourly_raw.get("temperature_2m", [])
            h_probs = hourly_raw.get("precipitation_probability", [])
            h_codes = hourly_raw.get("weather_code", [])

            current_hour_prefix = now_ist.strftime("%Y-%m-%dT%H")
            start_idx = 0
            for idx, t_str in enumerate(h_times):
                if t_str.startswith(current_hour_prefix):
                    start_idx = idx
                    break

            hourly_items: List[HourlyForecastItem] = []
            for idx in range(start_idx, min(start_idx + 24, len(h_times))):
                code = int(h_codes[idx]) if idx < len(h_codes) and h_codes[idx] is not None else 1
                hourly_items.append(
                    HourlyForecastItem(
                        time=h_times[idx],
                        temperature_c=float(h_temps[idx]),
                        rain_probability=int(h_probs[idx] or 0) if idx < len(h_probs) else 0,
                        weather_code=code,
                        condition=_wmo_text(code),
                    )
                )

            d_dates = daily_raw.get("time", [])
            d_max = daily_raw.get("temperature_2m_max", [])
            d_min = daily_raw.get("temperature_2m_min", [])
            d_rain = daily_raw.get("precipitation_sum", [])
            d_prob = daily_raw.get("precipitation_probability_max", [])
            d_wind = daily_raw.get("wind_speed_10m_max", [])
            d_codes = daily_raw.get("weather_code", [])

            daily_items: List[DailyForecastItem] = []
            for idx in range(len(d_dates)):
                code = int(d_codes[idx]) if idx < len(d_codes) and d_codes[idx] is not None else 1
                daily_items.append(
                    DailyForecastItem(
                        date=d_dates[idx],
                        temp_max_c=float(d_max[idx]),
                        temp_min_c=float(d_min[idx]),
                        rain_probability=int(d_prob[idx] or 0) if idx < len(d_prob) else 0,
                        precipitation_mm=float(d_rain[idx] or 0.0) if idx < len(d_rain) else 0.0,
                        wind_speed_max_kmh=float(d_wind[idx] or 0.0) if idx < len(d_wind) else 0.0,
                        weather_code=code,
                        condition=_wmo_text(code),
                    )
                )

            cur_code = int(cur_raw.get("weather_code", 1))
            cur_rain_prob = (
                hourly_items[0].rain_probability
                if hourly_items
                else (daily_items[0].rain_probability if daily_items else 0)
            )
            current_model = CurrentWeather(
                temperature_c=float(cur_raw.get("temperature_2m", 28.0)),
                feels_like_c=float(
                    cur_raw.get("apparent_temperature", cur_raw.get("temperature_2m", 28.0))
                ),
                humidity_percent=int(cur_raw.get("relative_humidity_2m", 60)),
                wind_speed_kmh=float(cur_raw.get("wind_speed_10m", 10.0)),
                rain_probability=cur_rain_prob,
                weather_code=cur_code,
                condition=_wmo_text(cur_code),
                sunrise=sunrise_dt.strftime("%H:%M"),
                sunset=sunset_dt.strftime("%H:%M"),
            )

            alerts = _derive_odisha_alerts(current_model, daily_items)

            resp = WeatherResponse(
                district_slug=district.slug,
                district_name=BilingualText(en=district.name_en, od=district.name_od),
                updated_at=now_ist,
                source="open-meteo",
                is_fallback=False,
                current=current_model,
                air_quality=aqi_data,
                alerts=alerts,
                hourly=hourly_items,
                daily=daily_items,
            )
            await cache.aset_model(cache_key, resp, ttl_seconds=settings.weather_cache_ttl_seconds)
            return resp
        except Exception as exc:
            logger.warning("Open-Meteo unavailable for %s (%s); serving fallback", district.slug, exc)
            fallback = _build_fallback_weather(
                district.slug, district.name_en, district.name_od, district.lat, district.lon
            )
            await cache.aset_model(cache_key, fallback, ttl_seconds=300)
            return fallback
