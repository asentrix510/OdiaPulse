"""Permitted public RSS feed registry and AI-free keyword/district categorizers."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Dict, List, Optional, Tuple

from app.location.data import ODISHA_DISTRICTS


@dataclass(frozen=True)
class NewsFeedSource:
    """Metadata for a permitted public RSS feed."""

    name: str
    url: str
    default_category: str
    language: str  # en | od


NATIONAL_ONLY_SOURCES = {"The Hindu - National"}

NEWS_FEEDS: List[NewsFeedSource] = [
    NewsFeedSource(
        name="OdishaTV",
        url="https://odishatv.in/feed",
        default_category="odisha",
        language="en",
    ),
    NewsFeedSource(
        name="Pragativadi",
        url="https://pragativadi.com/feed/",
        default_category="odisha",
        language="en",
    ),
    NewsFeedSource(
        name="OrissaPOST",
        url="https://www.orissapost.com/feed/",
        default_category="odisha",
        language="en",
    ),
    NewsFeedSource(
        name="Sambad English",
        url="https://sambadenglish.com/feed/",
        default_category="odisha",
        language="en",
    ),
    NewsFeedSource(
        name="The Hindu - Odisha",
        url="https://www.thehindu.com/news/national/odisha/feeder/default.rss",
        default_category="odisha",
        language="en",
    ),
    NewsFeedSource(
        name="PIB India",
        url="https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3",
        default_category="government",
        language="en",
    ),
    NewsFeedSource(
        name="The Hindu - National",
        url="https://www.thehindu.com/news/national/feeder/default.rss",
        default_category="national",
        language="en",
    ),
]

CATEGORY_LABELS: Dict[str, Tuple[str, str]] = {
    "odisha": ("Odisha News", "ଓଡ଼ିଶା ଖବର"),
    "national": ("National News", "ଜାତୀୟ ଖବର"),
    "district": ("District News", "ଜିଲ୍ଲା ଖବର"),
    "education": ("Education", "ଶିକ୍ଷା"),
    "government": ("Government Announcements", "ସରକାରୀ ଘୋଷଣା"),
    "culture": ("Culture & Entertainment", "ସଂସ୍କୃତି ଓ ମନୋରଞ୍ଜନ"),
    "agriculture": ("Agriculture", "କୃଷି"),
    "community": ("Community Events", "ସାମାଜିକ କାର୍ଯ୍ୟକ୍ରମ"),
}

CATEGORY_KEYWORDS: Dict[str, Tuple[str, ...]] = {
    "education": (
        "school", "college", "university", "exam", "student", "chse", "bse odisha",
        "opsc", "ossc", "scholarship", "admission", "neet", "jee", "utkal university",
        "ବିଦ୍ୟାଳୟ", "ପରୀକ୍ଷା", "ଛାତ୍ର", "ଶିକ୍ଷା",
    ),
    "agriculture": (
        "farmer", "paddy", "kharif", "rabi", "mandi", "crop", "irrigation", "msp",
        "kalia", "cm-kisan", "agriculture", "harvest", "fertilizer", "ଚାଷୀ", "ଧାନ", "କୃଷି",
    ),
    "government": (
        "cabinet", "chief minister", "cm ", "govt", "government", "yojana", "scheme",
        "subhadra", "notification", "gazette", "ministry", "assembly", "collector",
        "ସରକାର", "ଯୋଜନା", "ମୁଖ୍ୟମନ୍ତ୍ରୀ", "ସୁଭଦ୍ରା",
    ),
    "culture": (
        "jagannath", "puri", "temple", "festival", "odissi", "dance", "film", "cinema",
        "literature", "handloom", "sambalpuri", "rath yatra", "bali jatra", "art",
        "ସଂସ୍କୃତି", "ମନ୍ଦିର", "ଉତ୍ସବ", "ଓଡ଼ିଶୀ",
    ),
    "community": (
        "women", "self help", "shg", "mission shakti", "health camp", "marathon",
        "blood donation", "fair", "mela", "community", "awareness", "ମିଶନ ଶକ୍ତି",
    ),
}

# Hyperlocal landmarks & institutions mapped to district slugs
DISTRICT_LANDMARKS: Dict[str, Tuple[str, ...]] = {
    "puri": ("srimandir", "shrimandir", "jagannath temple", "bada danda", "konark", "chilika", "pipili"),
    "khordha": ("lok seva bhawan", "lingaraj", "nandankanan", "aiims bhubaneswar", "utkal university", "kiit", "kalinga stadium"),
    "cuttack": ("scb medical", "orissa high court", "barabati", "ravenshaw", "silver city", "bali jatra"),
    "sambalpur": ("hirakud", "burla", "vssut", "iim sambalpur", "samaleswari"),
    "sundargarh": ("nit rourkela", "rourkela steel", "rsp "),
    "balasore": ("chandipur", "drdo", "fakir mohan"),
    "mayurbhanj": ("similipal", "baripada"),
    "jagatsinghpur": ("paradip port", "paradeep"),
    "bhadrak": ("dhamra port",),
    "ganjam": ("gopalpur", "mkcg", "brahmapur"),
    "anugul": ("nalco angul", "talcher"),
    "jharsuguda": ("veer surendra sai airport", "ib valley"),
}


def detect_district_slug(title: str, summary: str) -> Optional[str]:
    """Detect an Odisha district slug from article text using districts, aliases, and landmarks."""
    text = f" {title} {summary} ".lower()
    for d in ODISHA_DISTRICTS:
        candidates = (
            d.name_en.lower(),
            d.name_od,
            d.hq_en.lower(),
            d.hq_od,
            *d.aliases,
            *DISTRICT_LANDMARKS.get(d.slug, ()),
        )
        for token in candidates:
            if len(token) >= 3 and token in text:
                return d.slug
    return None


def categorize_article(
    title: str, summary: str, default_category: str, source_name: str = ""
) -> str:
    """Assign an article category using deterministic keyword rules (zero AI)."""
    text = f"{title} {summary}".lower()
    # Keep non-Odisha national feeds strictly in "national" so they never pollute hyperlocal tabs
    if (default_category == "national" or source_name in NATIONAL_ONLY_SOURCES) and (
        "odisha" not in text and detect_district_slug(title, summary) is None
    ):
        return "national"

    for category, keywords in CATEGORY_KEYWORDS.items():
        if any(kw in text for kw in keywords):
            return category
    return default_category
