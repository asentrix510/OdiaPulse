"""Bilingual Duolingo-inspired friendly reminder message templates (AI-free)."""

from __future__ import annotations

from typing import Optional

from app.calendar.models.schemas import TithiWindow
from app.common import BilingualText


def _append_window(
    body_en: str, body_od: str, tithi_window: Optional[TithiWindow]
) -> tuple[str, str]:
    if tithi_window is None:
        return body_en, body_od
    return (
        f"{body_en} ({tithi_window.display.en})",
        f"{body_od} ({tithi_window.display.od})",
    )


def tomorrow_festival_message(
    name_en: str, name_od: str, tithi_window: Optional[TithiWindow] = None
) -> tuple[BilingualText, BilingualText]:
    title = BilingualText(
        en=f"Tomorrow is {name_en}!",
        od=f"ଆସନ୍ତାକାଲି {name_od}!",
    )
    en, od = _append_window(
        f"Tomorrow is {name_en}. Discover its cultural significance, rituals, and traditional dishes.",
        f"ଆସନ୍ତାକାଲି {name_od}! ଏହାର ପରମ୍ପରା, ପୂଜା ବିଧି ଓ ବିଶେଷ ବ୍ୟଞ୍ଜନ ବିଷୟରେ ଜାଣନ୍ତୁ।",
        tithi_window,
    )
    return title, BilingualText(en=en, od=od)


def festival_day_greeting(
    name_en: str, name_od: str, tithi_window: Optional[TithiWindow] = None
) -> tuple[BilingualText, BilingualText]:
    title = BilingualText(
        en=f"Warm wishes for {name_en}!",
        od=f"{name_od}ର ହାର୍ଦ୍ଦିକ ଶୁଭେଚ୍ଛା!",
    )
    en, od = _append_window(
        f"Today is {name_en}. Explore today's Odia Panjika, rituals, and cultural story.",
        f"ଆଜି ପବିତ୍ର {name_od}। ଆଜିର ଓଡ଼ିଆ ପାଞ୍ଜି, ନୀତିକାନ୍ତି ଓ ସାଂସ୍କୃତିକ ବିବରଣୀ ଦେଖନ୍ତୁ।",
        tithi_window,
    )
    return title, BilingualText(en=en, od=od)


def festival_countdown_message(
    name_en: str, name_od: str, days_left: int
) -> tuple[BilingualText, BilingualText]:
    title = BilingualText(
        en=f"{name_en} is {days_left} days away!",
        od=f"{name_od} ଆଉ {days_left} ଦିନ ପରେ!",
    )
    body = BilingualText(
        en=f"{name_en} is approaching! Discover its traditions, food, and celebrations across Odisha.",
        od=f"{name_od} ଆସୁଛି! ଏହାର ପରମ୍ପରା, ପିଠାପଣା ଓ ପାଳନ ବିଧି ବିଷୟରେ ଜାଣନ୍ତୁ।",
    )
    return title, body


def tomorrow_lunar_message(
    slug: str,
    name_en: str,
    name_od: str,
    tithi_window: Optional[TithiWindow] = None,
) -> tuple[BilingualText, BilingualText]:
    if slug == "purnima":
        title = BilingualText(en="Tomorrow is Purnima!", od="ଆସନ୍ତାକାଲି ପୂର୍ଣ୍ଣିମା!")
        en, od = _append_window(
            "Tomorrow is Purnima! Discover its significance and the traditional observances associated with it.",
            "ଆସନ୍ତାକାଲି ପୂର୍ଣ୍ଣିମା! ଏହାର ମହତ୍ତ୍ୱ ଓ ପାରମ୍ପରିକ ପୂଜା ବିଧି ବିଷୟରେ ଜାଣନ୍ତୁ।",
            tithi_window,
        )
        return title, BilingualText(en=en, od=od)
    if slug == "amavasya":
        title = BilingualText(en="Tomorrow is Amavasya", od="କାଲି ଅମାବାସ୍ୟା")
        en, od = _append_window(
            "Tomorrow is the monthly New Moon (Amavasya). Learn about its significance and quiet family observances.",
            "ଆସନ୍ତାକାଲି ଅମାବାସ୍ୟା ତିଥି। ଏହାର ପରମ୍ପରା ଓ ଶ୍ରଦ୍ଧା ପାଳନ ବିଷୟରେ ଜାଣନ୍ତୁ।",
            tithi_window,
        )
        return title, BilingualText(en=en, od=od)
    if slug == "ekadashi":
        title = BilingualText(en="Tomorrow is Ekadashi!", od="କାଲି ଏକାଦଶୀ!")
        en, od = _append_window(
            "Tomorrow is Ekadashi. Learn about its significance and common fasting traditions.",
            "ଆସନ୍ତାକାଲି ଏକାଦଶୀ! ଏହାର ମହତ୍ତ୍ୱ ଓ ଉପବାସ ପରମ୍ପରା ବିଷୟରେ ଜାଣନ୍ତୁ।",
            tithi_window,
        )
        return title, BilingualText(en=en, od=od)

    title = BilingualText(en=f"Tomorrow is {name_en}", od=f"କାଲି {name_od}")
    en, od = _append_window(
        f"Tomorrow's Panjika features {name_en}. Tap to view timings and significance.",
        f"ଆସନ୍ତାକାଲି {name_od}। ଶୁଭ ସମୟ ଓ ମହତ୍ତ୍ୱ ଜାଣିବା ପାଇଁ ଦେଖନ୍ତୁ।",
        tithi_window,
    )
    return title, BilingualText(en=en, od=od)


def tomorrow_tithi_message(
    paksha_en: str,
    paksha_od: str,
    tithi_en: str,
    tithi_od: str,
    tithi_window: Optional[TithiWindow] = None,
) -> tuple[BilingualText, BilingualText]:
    title = BilingualText(
        en=f"Tomorrow's Tithi: {paksha_en} {tithi_en}",
        od=f"ଆସନ୍ତାକାଲିର ତିଥି: {paksha_od} {tithi_od}",
    )
    en, od = _append_window(
        f"Plan your day with tomorrow's Odia Panjika ({paksha_en} {tithi_en}), sunrise, and Nakshatra timings.",
        f"ଆସନ୍ତାକାଲିର ଓଡ଼ିଆ ପାଞ୍ଜି ({paksha_od} {tithi_od}), ସୂର୍ଯ୍ୟୋଦୟ ଓ ନକ୍ଷତ୍ର ସୂଚନା ଦେଖନ୍ତୁ।",
        tithi_window,
    )
    return title, BilingualText(en=en, od=od)
