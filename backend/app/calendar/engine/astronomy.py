"""Pure-Python astronomical engine for Odia Panjika (Jean Meeus + Lahiri Ayanamsa).

Part 1: Julian Day, Lahiri Ayanamsa, Sun/Moon positions, and instantaneous Panchanga indices.
All public functions accept or return IST (UTC+05:30) datetimes.
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Tuple

IST = timezone(timedelta(hours=5, minutes=30))

# Top periodic terms for Moon's longitude (D, M, M', F, coeff in 1e-6 degrees) - Meeus Ch. 47
_MOON_LON_TERMS: Tuple[Tuple[int, int, int, int, int], ...] = (
    (0, 0, 1, 0, 6288774),
    (2, 0, -1, 0, 1274027),
    (2, 0, 0, 0, 658314),
    (0, 0, 2, 0, 213618),
    (0, 1, 0, 0, -185116),
    (0, 0, 0, 2, -114332),
    (2, 0, -2, 0, 58793),
    (2, -1, -1, 0, 57066),
    (2, 0, 1, 0, 53322),
    (2, -1, 0, 0, 45758),
    (0, 1, -1, 0, -40923),
    (1, 0, 0, 0, -34720),
    (0, 1, 1, 0, -30383),
    (2, 0, 0, -2, 15327),
    (0, 0, 1, 2, -12528),
    (0, 0, 1, -2, 10980),
    (4, 0, -1, 0, 10675),
    (0, 0, 3, 0, 10034),
    (4, 0, -2, 0, 8548),
    (2, 1, -1, 0, -7888),
    (2, 1, 0, 0, -6766),
    (1, 0, -1, 0, -5163),
    (1, 1, 0, 0, 4987),
    (2, -1, 1, 0, 4036),
    (2, 0, 2, 0, 3994),
    (4, 0, 0, 0, 3861),
    (2, 0, -3, 0, 3665),
    (0, 1, -2, 0, -2689),
    (2, 0, -1, 2, -2602),
    (2, -1, -2, 0, 2390),
    (1, 0, 1, 0, -2348),
    (2, -2, 0, 0, 2236),
    (0, 1, 2, 0, -2120),
    (0, 2, 0, 0, -2069),
    (2, -2, -1, 0, 2048),
    (2, 0, 1, -2, -1773),
    (2, 0, 0, 2, -1595),
    (4, -1, -1, 0, 1215),
    (0, 0, 2, 2, -1110),
    (3, 0, -1, 0, -892),
)

# Top periodic terms for Moon's latitude (D, M, M', F, coeff in 1e-6 degrees)
_MOON_LAT_TERMS: Tuple[Tuple[int, int, int, int, int], ...] = (
    (0, 0, 0, 1, 5128122),
    (0, 0, 1, 1, 280602),
    (0, 0, 1, -1, 277693),
    (2, 0, 0, -1, 173237),
    (2, 0, -1, 1, 55413),
    (2, 0, -1, -1, 46271),
    (2, 0, 0, 1, 32573),
    (0, 0, 2, 1, 17198),
    (2, 0, 1, -1, 9266),
    (0, 0, 2, -1, 8822),
    (2, -1, 0, -1, 8216),
    (2, 0, -2, -1, 4324),
    (2, 0, 1, 1, 4200),
    (2, 1, 0, -1, -3359),
)

# Top periodic terms for Moon's distance (D, M, M', F, coeff in meters)
_MOON_DIST_TERMS: Tuple[Tuple[int, int, int, int, int], ...] = (
    (0, 0, 1, 0, -20905355),
    (2, 0, -1, 0, -3699111),
    (2, 0, 0, 0, -2955968),
    (0, 0, 2, 0, -569925),
    (0, 1, 0, 0, 48888),
    (0, 0, 0, 2, -3149),
    (2, 0, -2, 0, 246158),
    (2, -1, -1, 0, -152138),
    (2, 0, 1, 0, -170733),
    (2, -1, 0, 0, -204586),
    (0, 1, -1, 0, -129620),
    (1, 0, 0, 0, 108743),
    (0, 1, 1, 0, 104755),
)


def _norm_deg(angle: float) -> float:
    return angle % 360.0


def datetime_to_jd(dt: datetime) -> float:
    """Convert timezone-aware datetime to Julian Day (UT)."""
    utc = dt.astimezone(timezone.utc)
    y = utc.year
    m = utc.month
    d = utc.day + (utc.hour + (utc.minute + utc.second / 60.0) / 60.0) / 24.0
    if m <= 2:
        y -= 1
        m += 12
    a = y // 100
    b = 2 - a + (a // 4)
    return int(365.25 * (y + 4716)) + int(30.6001 * (m + 1)) + d + b - 1524.5


def lahiri_ayanamsa(jd: float) -> float:
    """Chitra-Paksha (Lahiri) Ayanamsa in degrees for Julian Day."""
    t = (jd - 2451545.0) / 36525.0  # Julian centuries from J2000.0
    return 23.857092 + 1.39697128 * t - 0.0003086 * (t**2)


def solar_tropical_longitude_and_decl(jd: float) -> Tuple[float, float, float]:
    """Return Sun's (apparent tropical longitude deg, declination deg, eq of time minutes)."""
    t = (jd - 2451545.0) / 36525.0
    l0 = _norm_deg(280.46646 + 36000.76983 * t + 0.0003032 * (t**2))
    m = _norm_deg(357.52911 + 35999.05029 * t - 0.0001537 * (t**2))
    m_rad = math.radians(m)
    e = 0.016708634 - 0.000042037 * t - 0.0000001267 * (t**2)

    c = (
        (1.914602 - 0.004817 * t - 0.000014 * (t**2)) * math.sin(m_rad)
        + (0.019993 - 0.000101 * t) * math.sin(2 * m_rad)
        + 0.000289 * math.sin(3 * m_rad)
    )
    true_lon = l0 + c
    omega = math.radians(125.04 - 1934.136 * t)
    apparent_lon = _norm_deg(true_lon - 0.00569 - 0.00478 * math.sin(omega))

    obliq0 = 23.439291 - 0.0130042 * t
    obliq = math.radians(obliq0 + 0.00256 * math.cos(omega))
    decl = math.degrees(math.asin(math.sin(obliq) * math.sin(math.radians(apparent_lon))))

    y = math.tan(obliq / 2.0) ** 2
    l0_rad = math.radians(l0)
    eq_time = 4.0 * math.degrees(
        y * math.sin(2 * l0_rad)
        - 2 * e * math.sin(m_rad)
        + 4 * e * y * math.sin(m_rad) * math.cos(2 * l0_rad)
        - 0.5 * (y**2) * math.sin(4 * l0_rad)
        - 1.25 * (e**2) * math.sin(2 * m_rad)
    )
    return apparent_lon, decl, eq_time


def lunar_position(jd: float) -> Tuple[float, float, float]:
    """Return Moon's (apparent tropical longitude deg, ecliptic latitude deg, distance km)."""
    t = (jd - 2451545.0) / 36525.0
    l_prime = _norm_deg(
        218.3164477 + 481267.88123421 * t - 0.0015786 * (t**2) + (t**3) / 538841.0 - (t**4) / 65194000.0
    )
    d = _norm_deg(
        297.8501921 + 445267.1114034 * t - 0.0018819 * (t**2) + (t**3) / 545868.0 - (t**4) / 113065000.0
    )
    m = _norm_deg(357.5291092 + 35999.0502909 * t - 0.0001536 * (t**2) + (t**3) / 24490000.0)
    m_prime = _norm_deg(
        134.9633964 + 477198.8675055 * t + 0.0087414 * (t**2) + (t**3) / 69699.0 - (t**4) / 14712000.0
    )
    f = _norm_deg(
        93.2720950 + 483202.0175233 * t - 0.0036539 * (t**2) - (t**3) / 3526000.0 + (t**4) / 863310000.0
    )
    e = 1.0 - 0.002516 * t - 0.0000074 * (t**2)

    a1 = math.radians(_norm_deg(119.75 + 131.849 * t))
    a2 = math.radians(_norm_deg(53.09 + 479264.290 * t))
    a3 = math.radians(_norm_deg(313.45 + 481266.484 * t))

    sum_l = 0.0
    for cd, cm, cmp, cf, coeff in _MOON_LON_TERMS:
        arg = math.radians(cd * d + cm * m + cmp * m_prime + cf * f)
        factor = e if abs(cm) == 1 else (e * e if abs(cm) == 2 else 1.0)
        sum_l += coeff * factor * math.sin(arg)
    sum_l += 3958 * math.sin(a1) + 1962 * math.sin(math.radians(l_prime - f)) + 318 * math.sin(a2)

    sum_b = 0.0
    for cd, cm, cmp, cf, coeff in _MOON_LAT_TERMS:
        arg = math.radians(cd * d + cm * m + cmp * m_prime + cf * f)
        factor = e if abs(cm) == 1 else 1.0
        sum_b += coeff * factor * math.sin(arg)
    sum_b += (
        -2235 * math.sin(math.radians(l_prime))
        + 382 * math.sin(a3)
        + 175 * math.sin(a1 - math.radians(f))
        + 175 * math.sin(a1 + math.radians(f))
    )

    sum_r = 0.0
    for cd, cm, cmp, cf, coeff in _MOON_DIST_TERMS:
        arg = math.radians(cd * d + cm * m + cmp * m_prime + cf * f)
        factor = e if abs(cm) == 1 else 1.0
        sum_r += coeff * factor * math.cos(arg)

    omega = math.radians(125.04452 - 1934.136261 * t)
    nut_lon = -0.004778 * math.sin(omega)

    moon_lon = _norm_deg(l_prime + sum_l / 1_000_000.0 + nut_lon)
    moon_lat = sum_b / 1_000_000.0
    dist_km = 385000.56 + sum_r / 1000.0
    return moon_lon, moon_lat, dist_km


@dataclass(frozen=True)
class PanchangaInstant:
    """Instantaneous sidereal Panchanga indices at a specific datetime."""

    tithi_index: int  # 1..30 (15=Purnima, 30=Amavasya)
    nakshatra_index: int  # 0..26
    yoga_index: int  # 0..26
    karana_step: int  # 0..59
    solar_rashi_index: int  # 0..11
    moon_rashi_index: int  # 0..11
    solar_sidereal_lon: float
    lunar_sidereal_lon: float
    elongation: float


def compute_instant(dt: datetime) -> PanchangaInstant:
    """Compute Panchanga elements at a timezone-aware datetime `dt`."""
    jd = datetime_to_jd(dt)
    ayan = lahiri_ayanamsa(jd)
    sun_trop, _, _ = solar_tropical_longitude_and_decl(jd)
    moon_trop, _, _ = lunar_position(jd)

    sun_sid = _norm_deg(sun_trop - ayan)
    moon_sid = _norm_deg(moon_trop - ayan)
    elong = _norm_deg(moon_trop - sun_trop)

    return PanchangaInstant(
        tithi_index=int(elong // 12.0) + 1,
        nakshatra_index=int(moon_sid // (360.0 / 27.0)) % 27,
        yoga_index=int(_norm_deg(sun_sid + moon_sid) // (360.0 / 27.0)) % 27,
        karana_step=int(elong // 6.0) % 60,
        solar_rashi_index=int(sun_sid // 30.0) % 12,
        moon_rashi_index=int(moon_sid // 30.0) % 12,
        solar_sidereal_lon=sun_sid,
        lunar_sidereal_lon=moon_sid,
        elongation=elong,
    )
