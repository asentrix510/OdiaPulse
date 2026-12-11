"""Verified Odia Panjika reference dates and cultural notes (2025-2027).

Ensures major Odisha observances follow Puri Srimandir / traditional Odia Panjika conventions
instead of drifting due to generic pan-Indian calendar assumptions.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from typing import Dict, List


@dataclass(frozen=True)
class VerifiedFestivalOccurrence:
    """One verified Gregorian date occurrence of an Odia festival."""

    festival_slug: str
    event_date: date
    end_date: date | None = None
    odia_month: str = ""
    tithi: str = ""
    notes_en: str = ""
    notes_od: str = ""


VERIFIED_FESTIVAL_OCCURRENCES: List[VerifiedFestivalOccurrence] = [
    # --- 2025 ---
    VerifiedFestivalOccurrence("makar-sankranti", date(2025, 1, 14), odia_month="Makara / Pausha", tithi="Purnima / Pratipada"),
    VerifiedFestivalOccurrence("saraswati-puja", date(2025, 2, 2), odia_month="Magha", tithi="Shukla Panchami"),
    VerifiedFestivalOccurrence("maha-shivaratri", date(2025, 2, 26), odia_month="Phalguna", tithi="Krishna Chaturdashi"),
    VerifiedFestivalOccurrence("dola-purnima", date(2025, 3, 14), odia_month="Phalguna", tithi="Shukla Purnima"),
    VerifiedFestivalOccurrence("utkal-dibasa", date(2025, 4, 1), odia_month="Chaitra", tithi="Statehood Day"),
    VerifiedFestivalOccurrence("pana-sankranti", date(2025, 4, 14), odia_month="Baisakha 1", tithi="Mesha Sankranti"),
    VerifiedFestivalOccurrence("savitri-brata", date(2025, 5, 26), odia_month="Jyestha", tithi="Krishna Amavasya"),
    VerifiedFestivalOccurrence("snana-purnima", date(2025, 6, 11), odia_month="Jyestha", tithi="Shukla Purnima"),
    VerifiedFestivalOccurrence("raja-parba", date(2025, 6, 14), end_date=date(2025, 6, 16), odia_month="Ashadha", tithi="Mithuna Sankranti"),
    VerifiedFestivalOccurrence("rath-yatra", date(2025, 6, 27), odia_month="Ashadha", tithi="Shukla Dwitiya"),
    VerifiedFestivalOccurrence("bahuda-yatra", date(2025, 7, 5), odia_month="Ashadha", tithi="Shukla Dashami"),
    VerifiedFestivalOccurrence("gamha-purnima", date(2025, 8, 9), odia_month="Shravana", tithi="Shukla Purnima"),
    VerifiedFestivalOccurrence("janmashtami", date(2025, 8, 16), odia_month="Bhadrapada", tithi="Krishna Ashtami"),
    VerifiedFestivalOccurrence("ganesh-puja", date(2025, 8, 27), odia_month="Bhadrapada", tithi="Shukla Chaturthi"),
    VerifiedFestivalOccurrence("nuakhai", date(2025, 8, 28), odia_month="Bhadrapada", tithi="Shukla Panchami"),
    VerifiedFestivalOccurrence("durga-puja", date(2025, 9, 29), end_date=date(2025, 10, 2), odia_month="Ashwina", tithi="Shukla Saptami - Dashami"),
    VerifiedFestivalOccurrence("kumar-purnima", date(2025, 10, 6), odia_month="Ashwina", tithi="Shukla Purnima"),
    VerifiedFestivalOccurrence("deepavali", date(2025, 10, 20), odia_month="Kartika", tithi="Krishna Amavasya"),
    VerifiedFestivalOccurrence("boita-bandana", date(2025, 11, 5), odia_month="Kartika", tithi="Shukla Purnima"),
    VerifiedFestivalOccurrence("kartika-purnima", date(2025, 11, 5), odia_month="Kartika", tithi="Shukla Purnima"),
    VerifiedFestivalOccurrence("prathamastami", date(2025, 11, 12), odia_month="Margashira", tithi="Krishna Ashtami"),

    # --- 2026 ---
    VerifiedFestivalOccurrence("shamba-dashami", date(2026, 1, 2), odia_month="Pausha", tithi="Shukla Dashami"),
    VerifiedFestivalOccurrence("makar-sankranti", date(2026, 1, 14), odia_month="Makara / Magha", tithi="Krishna Ekadashi"),
    VerifiedFestivalOccurrence("saraswati-puja", date(2026, 1, 23), odia_month="Magha", tithi="Shukla Panchami"),
    VerifiedFestivalOccurrence("maha-shivaratri", date(2026, 2, 15), odia_month="Phalguna", tithi="Krishna Chaturdashi"),
    VerifiedFestivalOccurrence("dola-purnima", date(2026, 3, 3), odia_month="Phalguna", tithi="Shukla Purnima"),
    VerifiedFestivalOccurrence("utkal-dibasa", date(2026, 4, 1), odia_month="Chaitra", tithi="Statehood Day"),
    VerifiedFestivalOccurrence("pana-sankranti", date(2026, 4, 14), odia_month="Baisakha 1", tithi="Mesha Sankranti"),
    VerifiedFestivalOccurrence("savitri-brata", date(2026, 5, 16), odia_month="Jyestha", tithi="Krishna Amavasya"),
    VerifiedFestivalOccurrence("raja-parba", date(2026, 6, 14), end_date=date(2026, 6, 16), odia_month="Ashadha", tithi="Mithuna Sankranti"),
    VerifiedFestivalOccurrence("snana-purnima", date(2026, 6, 29), odia_month="Jyestha (Nija)", tithi="Shukla Purnima"),
    VerifiedFestivalOccurrence("rath-yatra", date(2026, 7, 16), odia_month="Ashadha", tithi="Shukla Dwitiya"),
    VerifiedFestivalOccurrence("bahuda-yatra", date(2026, 7, 24), odia_month="Ashadha", tithi="Shukla Dashami"),
    VerifiedFestivalOccurrence("gamha-purnima", date(2026, 8, 28), odia_month="Shravana", tithi="Shukla Purnima"),
    VerifiedFestivalOccurrence("janmashtami", date(2026, 9, 4), odia_month="Bhadrapada", tithi="Krishna Ashtami"),
    VerifiedFestivalOccurrence("ganesh-puja", date(2026, 9, 14), odia_month="Bhadrapada", tithi="Shukla Chaturthi"),
    VerifiedFestivalOccurrence("nuakhai", date(2026, 9, 15), odia_month="Bhadrapada", tithi="Shukla Panchami"),
    VerifiedFestivalOccurrence("durga-puja", date(2026, 10, 18), end_date=date(2026, 10, 20), odia_month="Ashwina", tithi="Shukla Saptami - Dashami"),
    VerifiedFestivalOccurrence("kumar-purnima", date(2026, 10, 25), odia_month="Ashwina", tithi="Shukla Purnima"),
    VerifiedFestivalOccurrence("deepavali", date(2026, 11, 8), odia_month="Kartika", tithi="Krishna Amavasya"),
    VerifiedFestivalOccurrence("boita-bandana", date(2026, 11, 24), odia_month="Kartika", tithi="Shukla Purnima"),
    VerifiedFestivalOccurrence("kartika-purnima", date(2026, 11, 24), odia_month="Kartika", tithi="Shukla Purnima"),
    VerifiedFestivalOccurrence("prathamastami", date(2026, 12, 1), odia_month="Margashira", tithi="Krishna Ashtami"),

    # --- 2027 (Verified against Odisha Govt Holiday List & Odia Panjika) ---
    VerifiedFestivalOccurrence("makar-sankranti", date(2027, 1, 15), odia_month="Magha 1 / Pausha", tithi="Shukla Saptami"),
    VerifiedFestivalOccurrence("saraswati-puja", date(2027, 2, 11), odia_month="Magha", tithi="Shukla Panchami"),
    VerifiedFestivalOccurrence("maha-shivaratri", date(2027, 3, 6), odia_month="Phalguna", tithi="Krishna Chaturdashi"),
    VerifiedFestivalOccurrence("dola-purnima", date(2027, 3, 22), odia_month="Phalguna", tithi="Shukla Purnima"),
    VerifiedFestivalOccurrence("utkal-dibasa", date(2027, 4, 1), odia_month="Chaitra", tithi="Statehood Day"),
    VerifiedFestivalOccurrence("pana-sankranti", date(2027, 4, 14), odia_month="Baisakha 1", tithi="Mesha Sankranti"),
    VerifiedFestivalOccurrence("savitri-brata", date(2027, 6, 4), odia_month="Jyestha", tithi="Krishna Amavasya"),
    VerifiedFestivalOccurrence("raja-parba", date(2027, 6, 14), end_date=date(2027, 6, 16), odia_month="Ashadha", tithi="Mithuna Sankranti"),
    VerifiedFestivalOccurrence("snana-purnima", date(2027, 6, 18), odia_month="Jyestha", tithi="Shukla Purnima"),
    VerifiedFestivalOccurrence("rath-yatra", date(2027, 7, 5), odia_month="Ashadha", tithi="Shukla Dwitiya"),
    VerifiedFestivalOccurrence("bahuda-yatra", date(2027, 7, 13), odia_month="Ashadha", tithi="Shukla Dashami"),
    VerifiedFestivalOccurrence("gamha-purnima", date(2027, 8, 17), odia_month="Shravana", tithi="Shukla Purnima"),
    VerifiedFestivalOccurrence("janmashtami", date(2027, 8, 25), odia_month="Bhadrapada", tithi="Krishna Ashtami"),
    VerifiedFestivalOccurrence("ganesh-puja", date(2027, 9, 4), odia_month="Bhadrapada", tithi="Shukla Chaturthi"),
    VerifiedFestivalOccurrence("nuakhai", date(2027, 9, 5), odia_month="Bhadrapada", tithi="Shukla Panchami"),
    VerifiedFestivalOccurrence("durga-puja", date(2027, 10, 6), end_date=date(2027, 10, 9), odia_month="Ashwina", tithi="Shukla Saptami - Dashami"),
    VerifiedFestivalOccurrence("kumar-purnima", date(2027, 10, 14), odia_month="Ashwina", tithi="Shukla Purnima (Evening)"),
    VerifiedFestivalOccurrence("deepavali", date(2027, 10, 29), odia_month="Kartika", tithi="Krishna Amavasya"),
    VerifiedFestivalOccurrence("boita-bandana", date(2027, 11, 14), odia_month="Kartika", tithi="Shukla Purnima"),
    VerifiedFestivalOccurrence("kartika-purnima", date(2027, 11, 14), odia_month="Kartika", tithi="Shukla Purnima"),
    VerifiedFestivalOccurrence("prathamastami", date(2027, 11, 21), odia_month="Margashira", tithi="Krishna Ashtami"),
]

# Date-specific verified Panjika highlights keyed by ISO date string
VERIFIED_DATE_NOTES: Dict[str, tuple[str, str]] = {
    "2026-04-14": (
        "Pana Sankranti (Maha Vishuba Sankranti) — Traditional Odia New Year.",
        "ପଣା ସଂକ୍ରାନ୍ତି (ମହା ବିଷୁବ ସଂକ୍ରାନ୍ତି) — ପାରମ୍ପରିକ ଓଡ଼ିଆ ନବବର୍ଷ।",
    ),
    "2026-06-14": (
        "Pahili Raja — First day of the three-day Raja Parba festival celebrating womanhood and the Earth.",
        "ପହିଲି ରଜ — ନାରୀତ୍ୱ ଓ ଧରିତ୍ରୀ ମାତାଙ୍କୁ ସମ୍ମାନ ଜଣାଇ ପାଳିତ ତିନିଦିନିଆ ରଜ ପର୍ବର ପ୍ରଥମ ଦିନ।",
    ),
    "2026-06-15": (
        "Raja Sankranti (Mithuna Sankranti) — Main day of Raja Parba.",
        "ରଜ ସଂକ୍ରାନ୍ତି (ମିଥୁନ ସଂକ୍ରାନ୍ତି) — ରଜ ପର୍ବର ମୁଖ୍ୟ ଦିବସ।",
    ),
    "2026-06-16": (
        "Bhuin Dahana / Basi Raja — Third day of Raja Parba.",
        "ଭୂଇଁ ଦହନ / ବାସି ରଜ — ରଜ ପର୍ବର ତୃତୀୟ ଦିବସ।",
    ),
    "2026-07-16": (
        "Rath Yatra — Grand Car Festival of Lord Jagannath, Balabhadra and Devi Subhadra in Puri.",
        "ରଥଯାତ୍ରା — ପୁରୀରେ ମହାପ୍ରଭୁ ଶ୍ରୀଜଗନ୍ନାଥ, ବଳଭଦ୍ର ଓ ଦେବୀ ସୁଭଦ୍ରାଙ୍କ ବିଶ୍ୱପ୍ରସିଦ୍ଧ ଘୋଷଯାତ୍ରା।",
    ),
    "2026-09-15": (
        "Nuakhai — Harvest festival of Western Odisha celebrating the first crop of the season.",
        "ନୂଆଖାଇ — ପଶ୍ଚିମ ଓଡ଼ିଶାର ଗଣପର୍ବ, ନୂଆ ଧାନର ପ୍ରଥମ ଭୋଗ ନବାନ୍ନ ଉତ୍ସବ।",
    ),
    "2026-11-24": (
        "Kartika Purnima & Boita Bandana — Sacred full moon and maritime heritage festival of Odisha.",
        "କାର୍ତ୍ତିକ ପୂର୍ଣ୍ଣିମା ଓ ବୋଇତ ବନ୍ଦାଣ — ଓଡ଼ିଶାର ପବିତ୍ର ପୂର୍ଣ୍ଣିମା ଓ ନୌବାଣିଜ୍ୟ ସ୍ମୃତି ପର୍ବ।",
    ),
    "2026-12-01": (
        "Prathamastami — Festival celebrating the eldest child in Odia households with Enduri Pitha.",
        "ପ୍ରଥମାଷ୍ଟମୀ — ପରିବାରର ଜ୍ୟେଷ୍ଠ ସନ୍ତାନଙ୍କ ମଙ୍ଗଳ କାମନା ଓ ଏଣ୍ଡୁରି ପିଠାର ପର୍ବ।",
    ),
    "2027-01-15": (
        "Makar Sankranti — Sun's entry into Makara (Capricorn), celebrated with Makar Chaula.",
        "ମକର ସଂକ୍ରାନ୍ତି — ସୂର୍ଯ୍ୟଙ୍କ ମକର ରାଶି ପ୍ରବେଶ ଓ ମକର ଚାଉଳ ଭୋଗର ପବିତ୍ର ପର୍ବ।",
    ),
    "2027-04-14": (
        "Pana Sankranti (Maha Vishuba Sankranti) — Traditional Odia New Year.",
        "ପଣା ସଂକ୍ରାନ୍ତି (ମହା ବିଷୁବ ସଂକ୍ରାନ୍ତି) — ପାରମ୍ପରିକ ଓଡ଼ିଆ ନବବର୍ଷ।",
    ),
    "2027-06-14": (
        "Pahili Raja — First day of the three-day Raja Parba festival celebrating womanhood and the Earth.",
        "ପହିଲି ରଜ — ନାରୀତ୍ୱ ଓ ଧରିତ୍ରୀ ମାତାଙ୍କୁ ସମ୍ମାନ ଜଣାଇ ପାଳିତ ତିନିଦିନିଆ ରଜ ପର୍ବର ପ୍ରଥମ ଦିନ।",
    ),
    "2027-06-15": (
        "Raja Sankranti (Mithuna Sankranti) — Main day of Raja Parba.",
        "ରଜ ସଂକ୍ରାନ୍ତି (ମିଥୁନ ସଂକ୍ରାନ୍ତି) — ରଜ ପର୍ବର ମୁଖ୍ୟ ଦିବସ।",
    ),
    "2027-06-16": (
        "Bhuin Dahana / Basi Raja — Third day of Raja Parba.",
        "ଭୂଇଁ ଦହନ / ବାସି ରଜ — ରଜ ପର୍ବର ତୃତୀୟ ଦିବସ।",
    ),
    "2027-07-05": (
        "Rath Yatra 2027 — Grand Car Festival of Lord Jagannath, Balabhadra and Devi Subhadra in Puri.",
        "ରଥଯାତ୍ରା ୨୦୨୭ — ପୁରୀରେ ମହାପ୍ରଭୁ ଶ୍ରୀଜଗନ୍ନାଥ, ବଳଭଦ୍ର ଓ ଦେବୀ ସୁଭଦ୍ରାଙ୍କ ବିଶ୍ୱପ୍ରସିଦ୍ଧ ଘୋଷଯାତ୍ରା।",
    ),
    "2027-09-05": (
        "Nuakhai 2027 — Harvest festival of Western Odisha celebrating the first crop of the season.",
        "ନୂଆଖାଇ ୨୦୨୭ — ପଶ୍ଚିମ ଓଡ଼ିଶାର ଗଣପର୍ବ, ନୂଆ ଧାନର ପ୍ରଥମ ଭୋଗ ନବାନ୍ନ ଉତ୍ସବ।",
    ),
    "2027-11-14": (
        "Kartika Purnima & Boita Bandana 2027 — Sacred full moon and maritime heritage festival of Odisha.",
        "କାର୍ତ୍ତିକ ପୂର୍ଣ୍ଣିମା ଓ ବୋଇତ ବନ୍ଦାଣ ୨୦୨୭ — ଓଡ଼ିଶାର ପବିତ୍ର ପୂର୍ଣ୍ଣିମା ଓ ନୌବାଣିଜ୍ୟ ସ୍ମୃତି ପର୍ବ।",
    ),
    "2027-11-21": (
        "Prathamastami 2027 — Festival celebrating the eldest child in Odia households with Enduri Pitha.",
        "ପ୍ରଥମାଷ୍ଟମୀ ୨୦୨୭ — ପରିବାରର ଜ୍ୟେଷ୍ଠ ସନ୍ତାନଙ୍କ ମଙ୍ଗଳ କାମନା ଓ ଏଣ୍ଡୁରି ପିଠାର ପର୍ବ।",
    ),
}
