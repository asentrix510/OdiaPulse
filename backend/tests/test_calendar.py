"""Tests for the Odia Panjika astronomy engine and Calendar API endpoints (2026 & 2027)."""

from datetime import date

from httpx import AsyncClient

from app.calendar.engine.odia_panjika import (
    compute_daily_panjika,
    compute_tithi_window_for_date,
)


def test_pana_sankranti_2026_and_2027() -> None:
    p26 = compute_daily_panjika(date(2026, 4, 14))
    assert p26.odia_solar_month_en == "Baisakha"
    assert p26.odia_solar_day == 1
    assert p26.is_sankranti is True

    p27 = compute_daily_panjika(date(2027, 4, 14))
    assert p27.odia_solar_month_en == "Baisakha"
    assert p27.odia_solar_day == 1
    assert p27.is_sankranti is True


def test_makar_sankranti_2027_falls_on_jan_15() -> None:
    p = compute_daily_panjika(date(2027, 1, 15))
    assert p.odia_solar_month_en == "Magha"
    assert p.odia_solar_day == 1
    assert p.is_sankranti is True


def test_adhika_jyestha_2026_and_rath_yatra_2026_2027() -> None:
    adhika = compute_daily_panjika(date(2026, 5, 25))
    assert adhika.is_adhika_masa is True
    assert adhika.odia_lunar_month_en == "Adhika Jyestha"

    rath26 = compute_daily_panjika(date(2026, 7, 16))
    assert rath26.odia_lunar_month_en == "Ashadha"
    assert rath26.tithi_en == "Dwitiya"

    rath27 = compute_daily_panjika(date(2027, 7, 5))
    assert rath27.odia_lunar_month_en == "Ashadha"
    assert rath27.tithi_en == "Dwitiya"


def test_tithi_transitions_span_full_ist_day() -> None:
    found_multi = False
    for day in range(1, 31):
        p = compute_daily_panjika(date(2027, 1, day))
        assert p.tithi_transitions[0].start_ist == "00:00"
        assert p.tithi_transitions[-1].end_ist == "24:00"
        if len(p.tithi_transitions) >= 2:
            found_multi = True
            assert p.tithi_transitions[0].end_ist == p.tithi_transitions[1].start_ist
    assert found_multi


async def test_calendar_api_day_month_year_2027(client: AsyncClient) -> None:
    day_resp = await client.get("/api/v1/calendar/day/2027-07-05", params={"district": "puri"})
    assert day_resp.status_code == 200
    d = day_resp.json()
    assert d["district_slug"] == "puri"
    assert d["tithi"]["en"] == "Dwitiya"
    assert d["odia_date"]["lunar_month"]["en"] == "Ashadha"

    month_resp = await client.get("/api/v1/calendar/month/2027/11", params={"district": "puri"})
    assert month_resp.status_code == 200
    m = month_resp.json()
    assert len(m["days"]) == 30
    assert any(cell["is_purnima"] for cell in m["days"])

    year_resp = await client.get("/api/v1/calendar/year/2027")
    assert year_resp.status_code == 200
    y = year_resp.json()
    assert y["year"] == 2027
    assert len(y["months"]) == 12


def test_multi_day_tithi_window_formatting() -> None:
    # Gamha/Rakhi Purnima 2027 (Aug 17): Purnima begins Aug 16 afternoon and ends Aug 17 afternoon
    w = compute_tithi_window_for_date(date(2027, 8, 17), expected_tithi_hint="Purnima")
    assert w.tithi_en == "Purnima"
    assert "Aug" in w.display_en
    assert "IST" in w.display_en
    assert "ପୂର୍ଣ୍ଣିମା" in w.display_od

    # Kumar Purnima 2027 (Oct 14): Purnima begins on Oct 14 evening (~18:50 IST) and runs into Oct 15
    kp = compute_tithi_window_for_date(date(2027, 10, 14), expected_tithi_hint="Shukla Purnima")
    assert kp.tithi_en == "Purnima"
    assert kp.start_ist_iso.startswith("2027-10-14")
    assert kp.end_ist_iso.startswith("2027-10-15")
