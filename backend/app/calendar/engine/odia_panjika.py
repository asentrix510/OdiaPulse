"""Core Odia Panjika daily composer combining astronomical math with Odisha conventions."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, time, timedelta
from typing import List, Optional, Tuple

from app.calendar.engine.astronomy import (
    IST,
    compute_instant,
    compute_moonrise_moonset,
    compute_solar_month_day,
    compute_sunrise_sunset,
    find_day_transitions,
    find_element_bounds,
)
from app.calendar.engine.constants import (
    GREGORIAN_MONTHS_SHORT,
    KARANAS,
    NAKSHATRAS,
    ODIA_SOLAR_MONTHS,
    ODIA_WEEKDAYS,
    PAKSHA_NAMES,
    RASHIS,
    TITHI_NAMES_BASE,
    TITHI_SIGNIFICANCE,
    YOGAS,
    to_odia_digits,
)
from app.calendar.engine.reference_data import VERIFIED_DATE_NOTES


@dataclass(frozen=True)
class TransitionSpan:
    """Time span during a civil IST day when a Panchanga element is active."""

    name_en: str
    name_od: str
    index: int
    start_ist: str
    end_ist: str


@dataclass(frozen=True)
class TithiWindowData:
    """Exact IST start-to-end window for a Tithi (often spanning two calendar days)."""

    tithi_en: str
    tithi_od: str
    start_ist_iso: str
    end_ist_iso: str
    display_en: str
    display_od: str


@dataclass(frozen=True)
class DailyPanjikaData:
    """Complete computed Odia Panjika data for a single Gregorian date."""

    gregorian_date: date
    weekday_en: str
    weekday_od: str
    odia_solar_month_en: str
    odia_solar_month_od: str
    odia_solar_day: int
    odia_solar_day_od: str
    odia_lunar_month_en: str
    odia_lunar_month_od: str
    is_adhika_masa: bool
    odia_sal: int
    odia_sal_od: str
    shaka_year: int
    paksha_key: str
    paksha_en: str
    paksha_od: str
    tithi_index: int
    tithi_en: str
    tithi_od: str
    tithi_start_ist: str
    tithi_end_ist: str
    tithi_window: Optional[TithiWindowData]
    tithi_transitions: List[TransitionSpan]
    nakshatra_en: str
    nakshatra_od: str
    nakshatra_end_ist: str
    nakshatra_transitions: List[TransitionSpan]
    yoga_en: str
    yoga_od: str
    yoga_end_ist: str
    karana_en: str
    karana_od: str
    solar_rashi_en: str
    solar_rashi_od: str
    moon_rashi_en: str
    moon_rashi_od: str
    sunrise_ist: str
    sunset_ist: str
    moonrise_ist: Optional[str]
    moonset_ist: Optional[str]
    is_sankranti: bool
    sankranti_name_en: Optional[str]
    sankranti_name_od: Optional[str]
    significance_en: str
    significance_od: str
    tradition: str


def _fmt_time(dt: Optional[datetime]) -> Optional[str]:
    return dt.astimezone(IST).strftime("%H:%M") if dt is not None else None


def _fmt_dt_short(dt: datetime, ref_date: date) -> str:
    local = dt.astimezone(IST)
    hhmm = local.strftime("%H:%M")
    if local.date() == ref_date:
        return hhmm
    if local.date() > ref_date:
        return f"{hhmm} (+1d)"
    return f"{hhmm} (-1d)"


def _format_tithi_window(
    start_dt: datetime, end_dt: datetime, tithi_en: str, tithi_od: str
) -> TithiWindowData:
    """Format full multi-day IST tithi duration (e.g. '17 Aug, 13:00' or '18 Aug, 04:00 – 19 Aug, 12:09 IST')."""
    s = start_dt.astimezone(IST)
    e = end_dt.astimezone(IST)
    s_mon_en, s_mon_od = GREGORIAN_MONTHS_SHORT[s.month - 1]
    e_mon_en, e_mon_od = GREGORIAN_MONTHS_SHORT[e.month - 1]

    s_hm = s.strftime("%H:%M")
    e_hm = e.strftime("%H:%M")
    display_en = f"{tithi_en}: {s.day} {s_mon_en}, {s_hm} – {e.day} {e_mon_en}, {e_hm} IST"
    display_od = (
        f"{tithi_od}: {to_odia_digits(s.day)} {s_mon_od} {to_odia_digits(s_hm)} – "
        f"{to_odia_digits(e.day)} {e_mon_od} {to_odia_digits(e_hm)} IST"
    )
    return TithiWindowData(
        tithi_en=tithi_en,
        tithi_od=tithi_od,
        start_ist_iso=s.isoformat(timespec="minutes"),
        end_ist_iso=e.isoformat(timespec="minutes"),
        display_en=display_en,
        display_od=display_od,
    )


def compute_tithi_window_for_date(
    target_date: date,
    expected_tithi_hint: Optional[str] = None,
    lat: float = 19.8135,
    lon: float = 85.8312,
) -> TithiWindowData:
    """Compute exact multi-day IST tithi window for a date or festival occurrence."""
    sunrise_dt, sunset_dt = compute_sunrise_sunset(target_date, lat, lon)
    probes = [
        sunrise_dt,
        datetime.combine(target_date, time(12, 0), tzinfo=IST),
        sunset_dt,
        datetime.combine(target_date, time(20, 0), tzinfo=IST),
        datetime.combine(target_date, time(23, 30), tzinfo=IST),
    ]
    chosen_dt = sunrise_dt
    chosen_idx = compute_instant(sunrise_dt).tithi_index

    if expected_tithi_hint:
        hint = expected_tithi_hint.lower()
        for probe in probes:
            idx = compute_instant(probe).tithi_index
            _, en_name, _ = _tithi_names(idx)
            if en_name.lower() in hint:
                chosen_dt = probe
                chosen_idx = idx
                break

    _, t_en, t_od = _tithi_names(chosen_idx)
    start_dt, end_dt = find_element_bounds(chosen_dt, "tithi_index")
    return _format_tithi_window(start_dt, end_dt, t_en, t_od)


def _tithi_names(tithi_idx: int) -> Tuple[str, str, str]:
    """Return (paksha_key, en, od) for tithi index 1..30."""
    if tithi_idx == 15:
        return "shukla", TITHI_NAMES_BASE[14][0], TITHI_NAMES_BASE[14][1]
    if tithi_idx == 30:
        return "krishna", TITHI_NAMES_BASE[15][0], TITHI_NAMES_BASE[15][1]
    if 1 <= tithi_idx <= 14:
        en, od = TITHI_NAMES_BASE[tithi_idx - 1]
        return "shukla", en, od
    en, od = TITHI_NAMES_BASE[tithi_idx - 16]
    return "krishna", en, od


def _karana_name(step: int) -> Tuple[str, str]:
    """Map half-tithi step (0..59) to Karana (en, od)."""
    if step == 0:
        return KARANAS["Kimstughna"]
    if step == 57:
        return KARANAS["Shakuni"]
    if step == 58:
        return KARANAS["Chatushpada"]
    if step == 59:
        return KARANAS["Naga"]
    repeating = ["Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti"]
    return KARANAS[repeating[(step - 1) % 7]]


def _find_amavasya_after(dt: datetime) -> datetime:
    """Find the upcoming New Moon (tithi 30 -> 1 boundary) after `dt`."""
    probe = dt
    for _ in range(70):
        cur = compute_instant(probe)
        nxt = compute_instant(probe + timedelta(hours=12))
        if cur.tithi_index >= 29 and nxt.tithi_index <= 2:
            lo, hi = probe, probe + timedelta(hours=12)
            for _ in range(20):
                mid = lo + (hi - lo) / 2
                if compute_instant(mid).tithi_index >= 29:
                    lo = mid
                else:
                    hi = mid
            return hi
        probe += timedelta(hours=12)
    return dt + timedelta(days=15)


def _find_amavasya_before(dt: datetime) -> datetime:
    """Find the previous New Moon (tithi 30 -> 1 boundary) before `dt`."""
    probe = dt
    for _ in range(70):
        cur = compute_instant(probe)
        prev = compute_instant(probe - timedelta(hours=12))
        if prev.tithi_index >= 29 and cur.tithi_index <= 2:
            lo, hi = probe - timedelta(hours=12), probe
            for _ in range(20):
                mid = lo + (hi - lo) / 2
                if compute_instant(mid).tithi_index >= 29:
                    lo = mid
                else:
                    hi = mid
            return hi
        probe -= timedelta(hours=12)
    return dt - timedelta(days=15)


def _compute_purnimanta_lunar_month(sunrise_dt: datetime, tithi_idx: int) -> Tuple[str, str, bool]:
    """Compute Purnimanta lunar month (used in Odisha) and detect Adhika Masa."""
    m1 = _find_amavasya_before(sunrise_dt)
    m2 = _find_amavasya_after(sunrise_dt)

    r1 = compute_instant(m1).solar_rashi_index
    r2 = compute_instant(m2).solar_rashi_index

    if r1 == r2:
        en, od = ODIA_SOLAR_MONTHS[r1 % 12]
        return f"Adhika {en}", f"ଅଧିକ {od}", True

    month_idx = r1 if tithi_idx <= 15 else r2
    en, od = ODIA_SOLAR_MONTHS[month_idx % 12]
    return en, od, False


def _compute_odia_sal_and_shaka(
    target_date: date,
    solar_month_idx: int,
    lunar_month_en: str,
    paksha_key: str,
    tithi_idx: int,
) -> Tuple[int, int]:
    """Compute Odia Sal (Amli San, starts on Sunia) and Shaka Samvat year."""
    if target_date.month < 3 or (target_date.month == 3 and target_date.day < 22 and solar_month_idx == 11):
        shaka = target_date.year - 79
    elif solar_month_idx == 11 and paksha_key == "krishna":
        shaka = target_date.year - 79
    else:
        shaka = target_date.year - 78

    is_post_sunia = False
    clean_lunar = lunar_month_en.replace("Adhika ", "")
    if target_date.month >= 9:
        if clean_lunar == "Bhadrapada" and paksha_key == "shukla" and tithi_idx >= 12:
            is_post_sunia = True
        elif clean_lunar in ("Ashwina", "Kartika", "Margashira", "Pausha"):
            is_post_sunia = True
    odia_sal = target_date.year - (592 if is_post_sunia else 593)
    return odia_sal, shaka


def _build_significance(
    target_date: date,
    tithi_idx: int,
    tithi_en: str,
    tithi_od: str,
    paksha_key: str,
    weekday_idx: int,
    solar_month_idx: int,
    is_sankranti: bool,
    sankranti_en: Optional[str],
    sankranti_od: Optional[str],
) -> Tuple[str, str]:
    """Generate curated bilingual significance text without AI."""
    iso_key = target_date.isoformat()
    if iso_key in VERIFIED_DATE_NOTES:
        return VERIFIED_DATE_NOTES[iso_key]

    parts_en: List[str] = []
    parts_od: List[str] = []

    if is_sankranti and sankranti_en and sankranti_od:
        parts_en.append(f"{sankranti_en} marks the solar transition into a new Odia month.")
        parts_od.append(f"{sankranti_od} ନୂତନ ଓଡ଼ିଆ ସୌର ମାସର ଆରମ୍ଭ ସୂଚାଏ।")

    lookup_tithi = tithi_idx if tithi_idx in (15, 30) else ((tithi_idx - 1) % 15) + 1
    if tithi_idx == 14:
        parts_en.append("Shukla Chaturdashi precedes Purnima and is auspicious for evening prayers.")
        parts_od.append("ଶୁକ୍ଳ ଚତୁର୍ଦ୍ଦଶୀ ପୂର୍ଣ୍ଣିମା ପୂର୍ବଦିନ ଭାବେ ସନ୍ଧ୍ୟା ପୂଜା ପାଇଁ ଶୁଭ।")
    elif tithi_idx == 29:
        parts_en.append(TITHI_SIGNIFICANCE[14][0])
        parts_od.append(TITHI_SIGNIFICANCE[14][1])
    elif lookup_tithi in TITHI_SIGNIFICANCE:
        parts_en.append(TITHI_SIGNIFICANCE[lookup_tithi][0])
        parts_od.append(TITHI_SIGNIFICANCE[lookup_tithi][1])
    else:
        paksha_label_en = "waxing" if paksha_key == "shukla" else "waning"
        paksha_label_od = "ଶୁକ୍ଳ ପକ୍ଷର" if paksha_key == "shukla" else "କୃଷ୍ଣ ପକ୍ଷର"
        parts_en.append(f"{tithi_en} falls in the {paksha_label_en} fortnight of the lunar cycle.")
        parts_od.append(f"{tithi_od} ଚନ୍ଦ୍ରମାସର {paksha_label_od} ଏକ ପବିତ୍ର ତିଥି।")

    if solar_month_idx == 7 and weekday_idx == 3:
        parts_en.append("Thursday in Margashira is celebrated in Odisha as Manabasa Gurubara in honour of Maa Lakshmi.")
        parts_od.append("ମାର୍ଗଶିର ମାସର ଗୁରୁବାର ଓଡ଼ିଶାରେ ମାଆ ଲକ୍ଷ୍ମୀଙ୍କ ମାଣବସା ଗୁରୁବାର ଭାବେ ପାଳିତ ହୁଏ।")

    return " ".join(parts_en), " ".join(parts_od)


def compute_daily_panjika(
    target_date: date,
    lat: float = 19.8135,
    lon: float = 85.8312,
    include_moon_and_transitions: bool = True,
) -> DailyPanjikaData:
    """Compute complete Odia Panjika for `target_date` at `(lat, lon)` (default: Puri, Odisha)."""
    sunrise_dt, sunset_dt = compute_sunrise_sunset(target_date, lat, lon)
    if include_moon_and_transitions:
        moonrise_dt, moonset_dt = compute_moonrise_moonset(target_date, lat, lon)
    else:
        moonrise_dt, moonset_dt = None, None

    at_sunrise = compute_instant(sunrise_dt)
    weekday_idx = target_date.weekday()
    weekday_en, weekday_od = ODIA_WEEKDAYS[weekday_idx]

    solar_month_idx, solar_day = compute_solar_month_day(target_date)
    solar_month_en, solar_month_od = ODIA_SOLAR_MONTHS[solar_month_idx]

    is_sankranti = solar_day == 1
    sankranti_name_en: Optional[str] = None
    sankranti_name_od: Optional[str] = None
    if is_sankranti:
        rashi_en, rashi_od = RASHIS[solar_month_idx]
        sankranti_name_en = f"{rashi_en} Sankranti"
        sankranti_name_od = f"{rashi_od} ସଂକ୍ରାନ୍ତି"

    paksha_key, tithi_en, tithi_od = _tithi_names(at_sunrise.tithi_index)
    paksha_en, paksha_od = PAKSHA_NAMES[paksha_key]
    tithi_transitions: List[TransitionSpan] = []
    tithi_window: Optional[TithiWindowData] = None

    if include_moon_and_transitions:
        tithi_start_dt, tithi_end_dt = find_element_bounds(sunrise_dt, "tithi_index")
        tithi_start_str = _fmt_dt_short(tithi_start_dt, target_date)
        tithi_end_str = _fmt_dt_short(tithi_end_dt, target_date)
        tithi_window = _format_tithi_window(tithi_start_dt, tithi_end_dt, tithi_en, tithi_od)
        raw_tithi_trans = find_day_transitions(target_date, "tithi_index")
        day_start = datetime.combine(target_date, time(0, 0), tzinfo=IST)

        if raw_tithi_trans:
            cursor = day_start
            for old_v, _, tr_dt in raw_tithi_trans:
                _, old_en, old_od = _tithi_names(old_v)
                tithi_transitions.append(
                    TransitionSpan(
                        name_en=old_en,
                        name_od=old_od,
                        index=old_v,
                        start_ist=_fmt_dt_short(cursor, target_date),
                        end_ist=_fmt_dt_short(tr_dt, target_date),
                    )
                )
                cursor = tr_dt
            last_new = raw_tithi_trans[-1][1]
            _, new_en, new_od = _tithi_names(last_new)
            tithi_transitions.append(
                TransitionSpan(
                    name_en=new_en,
                    name_od=new_od,
                    index=last_new,
                    start_ist=_fmt_dt_short(cursor, target_date),
                    end_ist="24:00",
                )
            )
        else:
            tithi_transitions.append(
                TransitionSpan(
                    name_en=tithi_en,
                    name_od=tithi_od,
                    index=at_sunrise.tithi_index,
                    start_ist="00:00",
                    end_ist="24:00",
                )
            )
    else:
        tithi_start_str = "00:00"
        tithi_end_str = "24:00"

    nak_en, nak_od = NAKSHATRAS[at_sunrise.nakshatra_index]
    nak_transitions: List[TransitionSpan] = []
    if include_moon_and_transitions:
        _, nak_end_dt = find_element_bounds(sunrise_dt, "nakshatra_index")
        nak_end_str = _fmt_dt_short(nak_end_dt, target_date)
        raw_nak_trans = find_day_transitions(target_date, "nakshatra_index")
        day_start = datetime.combine(target_date, time(0, 0), tzinfo=IST)
        if raw_nak_trans:
            cursor = day_start
            for old_v, _, tr_dt in raw_nak_trans:
                o_en, o_od = NAKSHATRAS[old_v]
                nak_transitions.append(
                    TransitionSpan(
                        name_en=o_en,
                        name_od=o_od,
                        index=old_v,
                        start_ist=_fmt_dt_short(cursor, target_date),
                        end_ist=_fmt_dt_short(tr_dt, target_date),
                    )
                )
                cursor = tr_dt
            last_nak = raw_nak_trans[-1][1]
            n_en, n_od = NAKSHATRAS[last_nak]
            nak_transitions.append(
                TransitionSpan(
                    name_en=n_en,
                    name_od=n_od,
                    index=last_nak,
                    start_ist=_fmt_dt_short(cursor, target_date),
                    end_ist="24:00",
                )
            )
        else:
            nak_transitions.append(
                TransitionSpan(
                    name_en=nak_en,
                    name_od=nak_od,
                    index=at_sunrise.nakshatra_index,
                    start_ist="00:00",
                    end_ist="24:00",
                )
            )
    else:
        nak_end_str = "24:00"

    yoga_en, yoga_od = YOGAS[at_sunrise.yoga_index]
    if include_moon_and_transitions:
        _, yoga_end_dt = find_element_bounds(sunrise_dt, "yoga_index")
        yoga_end_str = _fmt_dt_short(yoga_end_dt, target_date)
    else:
        yoga_end_str = "24:00"
    karana_en, karana_od = _karana_name(at_sunrise.karana_step)

    lunar_month_en, lunar_month_od, is_adhika = _compute_purnimanta_lunar_month(
        sunrise_dt, at_sunrise.tithi_index
    )
    odia_sal, shaka_year = _compute_odia_sal_and_shaka(
        target_date, solar_month_idx, lunar_month_en, paksha_key, at_sunrise.tithi_index
    )

    sun_rashi_en, sun_rashi_od = RASHIS[at_sunrise.solar_rashi_index]
    moon_rashi_en, moon_rashi_od = RASHIS[at_sunrise.moon_rashi_index]

    sig_en, sig_od = _build_significance(
        target_date=target_date,
        tithi_idx=at_sunrise.tithi_index,
        tithi_en=tithi_en,
        tithi_od=tithi_od,
        paksha_key=paksha_key,
        weekday_idx=weekday_idx,
        solar_month_idx=solar_month_idx,
        is_sankranti=is_sankranti,
        sankranti_en=sankranti_name_en,
        sankranti_od=sankranti_name_od,
    )

    return DailyPanjikaData(
        gregorian_date=target_date,
        weekday_en=weekday_en,
        weekday_od=weekday_od,
        odia_solar_month_en=solar_month_en,
        odia_solar_month_od=solar_month_od,
        odia_solar_day=solar_day,
        odia_solar_day_od=to_odia_digits(solar_day),
        odia_lunar_month_en=lunar_month_en,
        odia_lunar_month_od=lunar_month_od,
        is_adhika_masa=is_adhika,
        odia_sal=odia_sal,
        odia_sal_od=to_odia_digits(odia_sal),
        shaka_year=shaka_year,
        paksha_key=paksha_key,
        paksha_en=paksha_en,
        paksha_od=paksha_od,
        tithi_index=at_sunrise.tithi_index,
        tithi_en=tithi_en,
        tithi_od=tithi_od,
        tithi_start_ist=tithi_start_str,
        tithi_end_ist=tithi_end_str,
        tithi_window=tithi_window,
        tithi_transitions=tithi_transitions,
        nakshatra_en=nak_en,
        nakshatra_od=nak_od,
        nakshatra_end_ist=nak_end_str,
        nakshatra_transitions=nak_transitions,
        yoga_en=yoga_en,
        yoga_od=yoga_od,
        yoga_end_ist=yoga_end_str,
        karana_en=karana_en,
        karana_od=karana_od,
        solar_rashi_en=sun_rashi_en,
        solar_rashi_od=sun_rashi_od,
        moon_rashi_en=moon_rashi_en,
        moon_rashi_od=moon_rashi_od,
        sunrise_ist=_fmt_time(sunrise_dt) or "06:00",
        sunset_ist=_fmt_time(sunset_dt) or "18:00",
        moonrise_ist=_fmt_time(moonrise_dt),
        moonset_ist=_fmt_time(moonset_dt),
        is_sankranti=is_sankranti,
        sankranti_name_en=sankranti_name_en,
        sankranti_name_od=sankranti_name_od,
        significance_en=sig_en,
        significance_od=sig_od,
        tradition="Odisha Panjika (Puri / Lahiri Drik Ganita)",
    )
