"""Job portal aggregation, deterministic classification, seeding, and filtering services."""

from __future__ import annotations

import asyncio
import hashlib
import logging
import re
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from html import unescape
from typing import Any, Dict, List, Optional, Tuple

import feedparser
import httpx
from sqlalchemy import and_, case, delete, desc, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.cache import cache
from app.common import BilingualText
from app.database.models import JobListingORM
from app.http_client import acquire_http_client, get_with_retry
from app.jobs.schemas import (
    JobListingResponse,
    JobListResponse,
    JobPortalLink,
    JobStatsResponse,
)
from app.jobs.verified_data import (
    JOB_PORTALS,
    QUALIFICATION_LABELS,
    ROLE_LABELS,
    SECTOR_LABELS,
    VERIFIED_JOBS,
)
from app.news.feeds import detect_district_slug

logger = logging.getLogger("odiapulse.jobs")

_TAG_RE = re.compile(r"<[^>]+>")
_REFRESH_LOCK = asyncio.Lock()


@dataclass(frozen=True)
class JobFeedSource:
    name: str
    url: str
    limit: int


JOB_FEEDS: List[JobFeedSource] = [
    JobFeedSource(name="FreeJobAlert", url="https://www.freejobalert.com/feed/", limit=100),
    JobFeedSource(
        name="IndGovtJobs",
        url="https://www.indgovtjobs.in/feeds/posts/default?alt=rss",
        limit=25,
    ),
    JobFeedSource(
        name="Google News Odisha Jobs",
        url="https://news.google.com/rss/search?q=Odisha+recruitment+jobs+2026+OR+2027&hl=en-IN&gl=IN&ceid=IN:en",
        limit=80,
    ),
    JobFeedSource(
        name="Google News Bhubaneswar IT",
        url="https://news.google.com/rss/search?q=Bhubaneswar+IT+software+hiring+jobs+2026+OR+2027&hl=en-IN&gl=IN&ceid=IN:en",
        limit=50,
    ),
]

# Filter out generic SEO roundup/listicle posts that aren't specific job notifications
_ROUNDUP_RE = re.compile(
    r"^(latest\s+(?:\w+\s+){0,3}(?:jobs?|vacanc(?:y|ies)|recruitments?)\b|"
    r"top\s+\d+\s+govt|upcoming\s+govt\s+jobs|sarkari\s+result\s+list|"
    r"daily\s+job\s+alerts?|weekly\s+employment\s+news|jobs?\s+for\s+freshers\s+202\d)",
    re.IGNORECASE,
)

# Skip non-recruitment articles (pure answer key / syllabus / cutoff / result noise)
_NON_JOB_RE = re.compile(
    r"\b(answer\s+key|cut\s*off|syllabus\s+pdf|previous\s+year\s+papers?|score\s*card|"
    r"merit\s+list|result(?:\s+202\d)?\s+(?:out|declared|released|link)|marksheet|"
    r"admit\s+card\s+out|hall\s+ticket\s+out)\b",
    re.IGNORECASE,
)

_VACANCY_RE = re.compile(
    r"\b(\d{1,3}(?:,\d{3})+|\d{1,5})\s*(?:\+?\s*)?"
    r"(posts?|vacanc(?:y|ies)|seats?|openings?|slots?)\b",
    re.IGNORECASE,
)

_LAST_DATE_DMY_RE = re.compile(
    r"(?:last\s+date|apply\s+by|closing\s+on|deadline)\s*[:\-–]?\s*"
    r"(\d{1,2})[./\-](\d{1,2})[./\-](202\d)",
    re.IGNORECASE,
)

_MONTHS = {
    "jan": 1, "january": 1,
    "feb": 2, "february": 2,
    "mar": 3, "march": 3,
    "apr": 4, "april": 4,
    "may": 5,
    "jun": 6, "june": 6,
    "jul": 7, "july": 7,
    "aug": 8, "august": 8,
    "sep": 9, "sept": 9, "september": 9,
    "oct": 10, "october": 10,
    "nov": 11, "november": 11,
    "dec": 12, "december": 12,
}

_LAST_DATE_WORD_RE = re.compile(
    r"(?:last\s+date|apply\s+by|closing\s+on|deadline)\s*[:\-–]?\s*"
    r"(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})[,\s]+(202\d)",
    re.IGNORECASE,
)

_AGE_RANGE_RE = re.compile(r"\b(1[6-9]|2\d|3\d)\s*(?:to|\-|–)\s*(2\d|3\d|4\d|5\d|6\d)\s*years?\b", re.IGNORECASE)
_AGE_MAX_RE = re.compile(r"(?:max(?:imum)?\s*age|upper\s*age|up\s*to)\s*[:\-–]?\s*(2\d|3\d|4\d|5\d|6\d)\s*years?", re.IGNORECASE)

_ODISHA_KEYWORDS = (
    "odisha", "orissa", "ossc", "opsc", "osssc", "ousssc", "bhubaneswar", "bbsr", "cuttack",
    "puri", "sambalpur", "rourkela", "berhampur", "brahmapur", "balasore", "baleshwar",
    "angul", "anugul", "koraput", "baripada", "mayurbhanj", "jharsuguda", "khordha", "khurda",
    "jajpur", "bhadrak", "dhenkanal", "ganjam", "gopalpur", "kalahandi", "kendrapada", "kendrapara",
    "boudh", "baudh", "keonjhar", "kendujhar", "sundargarh", "bargarh", "balangir", "bolangir",
    "rayagada", "malkangiri", "nabarangpur", "nuapada", "sonepur", "subarnapur", "deogarh",
    "kandhamal", "phulbani", "nayagarh", "jagatsinghpur", "gajapati", "paradip", "paradeep",
    "talcher", "burla", "jatni", "nalco", "mahanadi coalfields", "mcl", "optcl", "ohpc", "omc",
    "gridco", "ocac", "aiims bhubaneswar", "nit rourkela", "iit bhubaneswar", "iiser berhampur",
    "iim sambalpur", "niser", "vssut", "ouat", "utkal university", "ravenshaw", "scb medical",
    "mkcg", "vimsar", "bse odisha", "otet", "east coast railway", "rrcbbs", "orissa high court",
    "odisha police", "csm tech", "csm technologies", "mindfire", "esspl",
)

# Map recognizable organizations/acronyms in RSS titles to verified official portals
_OFFICIAL_URL_MAP: List[Tuple[Tuple[str, ...], str]] = [
    (("opsc", "odisha public service"), "https://www.opsc.gov.in/"),
    (("ossc", "odisha staff selection"), "https://www.ossc.gov.in/"),
    (("osssc", "subordinate staff selection"), "https://www.osssc.gov.in/"),
    (("ousssc", "odisha police"), "https://ousssc.odisha.gov.in/"),
    (("orissa high court", "high court of orissa"), "https://orissahighcourt.nic.in/"),
    (("aiims bhubaneswar",), "https://aiimsbhubaneswar.nic.in/"),
    (("nit rourkela",), "https://www.nitrkl.ac.in/"),
    (("iit bhubaneswar",), "https://www.iitbbs.ac.in/"),
    (("nalco",), "https://www.nalcoindia.com/"),
    (("mahanadi coalfields", "mcl "), "https://www.mahanadicoal.in/"),
    (("sail", "rourkela steel"), "https://sailcareers.com/"),
    (("east coast railway", "rrc bhubaneswar"), "https://rrcbbs.org.in/"),
    (("rrb ", "railway recruitment"), "https://indianrailways.gov.in/"),
    (("upsc",), "https://www.upsc.gov.in/"),
    (("ssc ", "staff selection commission"), "https://ssc.gov.in/"),
    (("ibps",), "https://www.ibps.in/"),
    (("sbi ", "state bank of india"), "https://sbi.bank.in/web/careers/current-openings"),
    (("rbi ", "reserve bank of india"), "https://opportunities.rbi.org.in/"),
    (("ippb", "india post payments bank"), "https://www.ippbonline.com/"),
    (("bank of maharashtra",), "https://bankofmaharashtra.in/"),
    (("oriental insurance", "oicl"), "https://orientalinsurance.org.in/"),
    (("bank of baroda",), "https://www.bankofbaroda.in/career"),
    (("pnb ", "punjab national bank"), "https://www.pnbindia.in/Recruitments.aspx"),
    (("canara bank",), "https://canarabank.com/pages/Careers"),
    (("union bank",), "https://www.unionbankofindia.co.in/english/recruitment.aspx"),
    (("indian bank",), "https://www.indianbank.in/career/"),
    (("lic ",), "https://licindia.in/web/guest/careers"),
    (("nabard",), "https://www.nabard.org/careers-notices1.aspx"),
    (("drdo",), "https://www.drdo.gov.in/drdo/careers"),
    (("isro",), "https://www.isro.gov.in/Careers.html"),
    (("fssai",), "https://www.fssai.gov.in/"),
    (("bel ", "bharat electronics"), "https://bel-india.in/careers/"),
    (("bhel",), "https://careers.bhel.in/"),
    (("ntpc",), "https://careers.ntpc.co.in/"),
    (("ongc",), "https://ongcindia.com/web/eng/career"),
    (("iocl", "indian oil"), "https://iocl.com/latest-job-opening"),
    (("coal india",), "https://www.coalindia.in/career-cil/"),
    (("hal ", "hindustan aeronautics"), "https://hal-india.co.in/career"),
    (("esic",), "https://www.esic.gov.in/recruitments"),
    (("epfo",), "https://www.epfindia.gov.in/site_en/Recruitments.php"),
    (("india post", "gds "), "https://indiapostgdsonline.gov.in/"),
    (("army", "agniveer"), "https://joinindianarmy.nic.in/"),
    (("navy",), "https://www.joinindiannavy.gov.in/"),
    (("air force", "afcat"), "https://afcat.cdac.in/"),
    (("crpf",), "https://rect.crpf.gov.in/"),
    (("bsf",), "https://rectt.bsf.gov.in/"),
    (("cisf",), "https://cisfrectt.cisf.gov.in/"),
]


def _clean_html(raw: str, max_len: int = 240) -> str:
    text = unescape(_TAG_RE.sub(" ", raw or ""))
    cleaned = " ".join(text.split())
    if len(cleaned) <= max_len:
        return cleaned
    return cleaned[: max_len - 1].rsplit(" ", 1)[0].rstrip(",;:-") + "…"


def _title_hash(title: str) -> str:
    norm = re.sub(r"[^a-z0-9\u0b00-\u0b7f]+", "", title.lower())
    return hashlib.sha256(norm.encode("utf-8")).hexdigest()


def _parse_pub_date(entry: Any) -> datetime:
    for field in ("published", "updated", "created"):
        val = entry.get(field)
        if val:
            try:
                dt = parsedate_to_datetime(val)
                if dt.tzinfo is None:
                    dt = dt.replace(tzinfo=timezone.utc)
                return dt
            except Exception:
                pass
    for struct_field in ("published_parsed", "updated_parsed"):
        st = entry.get(struct_field)
        if st:
            try:
                return datetime(*st[:6], tzinfo=timezone.utc)
            except Exception:
                pass
    return datetime.now(timezone.utc)


def _extract_vacancies(text: str) -> Optional[int]:
    m = _VACANCY_RE.search(text)
    if not m:
        return None
    try:
        n = int(m.group(1).replace(",", ""))
        return n if 1 <= n <= 200000 else None
    except ValueError:
        return None


def _extract_last_date(text: str) -> Optional[date]:
    m = _LAST_DATE_DMY_RE.search(text)
    if m:
        try:
            d, mo, y = int(m.group(1)), int(m.group(2)), int(m.group(3))
            return date(y, mo, d)
        except ValueError:
            pass
    m2 = _LAST_DATE_WORD_RE.search(text)
    if m2:
        try:
            d = int(m2.group(1))
            mo = _MONTHS.get(m2.group(2).lower())
            y = int(m2.group(3))
            if mo:
                return date(y, mo, d)
        except ValueError:
            pass
    return None


def _extract_age(text: str) -> Tuple[Optional[int], Optional[int]]:
    m = _AGE_RANGE_RE.search(text)
    if m:
        low, high = int(m.group(1)), int(m.group(2))
        if low <= high:
            return low, high
    m2 = _AGE_MAX_RE.search(text)
    if m2:
        return None, int(m2.group(1))
    return None, None


def _extract_organization(title: str) -> str:
    cleaned = re.split(
        r"\s+(?:Recruitment|Notification|Jobs?|Vacanc(?:y|ies)|Apply Online|Walk[\-\s]?in|202[5-8]|Advt)\b",
        title,
        maxsplit=1,
        flags=re.IGNORECASE,
    )[0].strip(" -–:|,")
    if 2 <= len(cleaned) <= 90:
        return cleaned
    return "Public Recruitment"


def _has_any(text_low: str, terms: Tuple[str, ...]) -> bool:
    """Word-boundary match so short acronyms never match inside other words or hyphenated codes."""
    pattern = r"(?<![a-z0-9-])(?:" + "|".join(re.escape(t.strip()) for t in terms) + r")(?![a-z0-9-])"
    return bool(re.search(pattern, text_low))


_BANKING_TERMS = (
    "bank", "banking", "ibps", "sbi", "rbi", "ippb", "insurance", "oicl", "lic",
    "nabard", "niacl", "sidbi", "pnb", "bob", "canara bank", "union bank", "indian bank",
)
_RAILWAY_TERMS = ("railway", "railways", "rrb", "rrc", "ecor", "east coast railway", "metro rail", "irctc", "rites")
_DEFENCE_TERMS = (
    "police", "constable", "sub inspector", "army", "navy", "air force", "agniveer",
    "crpf", "bsf", "cisf", "itbp", "ssb", "nda", "cds", "afcat", "defence", "drdo", "coast guard",
)
_HEALTHCARE_TERMS = (
    "aiims", "hospital", "medical", "nursing", "nurse", "doctor", "pharmacist",
    "health", "esic", "nhm", "ophthalmic", "mbbs", "paramedical",
)
_JUDICIARY_TERMS = ("high court", "district court", "judge", "judicial", "legal", "advocate", "tribunal", "law officer")
_EDUCATION_TERMS = (
    "iit", "nit", "iim", "iiser", "university", "college", "school", "teacher", "professor",
    "faculty", "lecturer", "kvs", "nvs", "ncert", "ugc", "csir", "isro", "icar", "iipa", "research",
)
_PSU_TERMS = (
    "nalco", "mcl", "sail", "ntpc", "ongc", "iocl", "bhel", "bel", "gail", "hpcl", "bpcl",
    "hal", "coal india", "psu", "powergrid", "nhpc", "nmdc", "pgcil", "rspi", "rourkela steel",
    "optcl", "ohpc", "omc", "gridco",
)
_IT_TERMS = (
    "software", "developer", "programmer", "frontend", "front-end", "backend", "back-end",
    "full stack", "fullstack", "devops", "sre", "cloud", "aws", "azure", "gcp", "kubernetes",
    "data engineer", "data scientist", "machine learning", "ai", "genai", "llm", "python",
    "java", "javascript", "typescript", "react", "angular", "node", "golang", "rust", "cyber",
    "qa", "automation", "sdet", "support engineer", "solution architect", "solutions architect",
    "saas", "it", "ocac", "infosys", "tcs", "wipro", "mindfire", "csm", "esspl", "deloitte",
    "platform engineer", "systems engineer", "service desk", "database", "mobile", "android", "ios",
)


def _match_official_url(text_low: str) -> Optional[str]:
    for needles, url in _OFFICIAL_URL_MAP:
        if _has_any(text_low, needles):
            return url
    return None


def _classify_scope(text_low: str) -> str:
    return "odisha" if _has_any(text_low, _ODISHA_KEYWORDS) else "all_india"


def _classify_sector(text_low: str, scope: str) -> str:
    if _has_any(text_low, _PSU_TERMS):
        return "psu"
    if _has_any(text_low, _BANKING_TERMS):
        return "banking_insurance"
    if _has_any(text_low, _RAILWAY_TERMS):
        return "railway"
    if _has_any(text_low, _DEFENCE_TERMS):
        return "defence_police"
    if _has_any(text_low, _HEALTHCARE_TERMS):
        return "healthcare"
    if _has_any(text_low, _JUDICIARY_TERMS):
        return "judiciary"
    if _has_any(text_low, _EDUCATION_TERMS):
        return "education_research"
    if _has_any(text_low, _IT_TERMS):
        return "it_software"
    if scope == "odisha":
        return "odisha_govt"
    return "central_govt"


def _classify_role(text_low: str) -> str:
    if _has_any(text_low, ("data engineer", "data scientist", "ai", "ml", "genai", "llm", "machine learning", "cloud", "devops", "sre", "platform engineer", "analytics", "kubernetes")):
        return "data_ai"
    if _has_any(text_low, ("software", "developer", "programmer", "full stack", "fullstack", "frontend", "backend", "engineer", "architect", "sdet", "qa", "automation", "security engineer", "support engineer", "mobile", "android", "ios")):
        if _has_any(text_low, ("civil", "mechanical", "electrical", "mining", "chemical", "je", "junior engineer", "architectural", "maintenance", "telecom")):
            return "engineering"
        return "software_it"
    if _has_any(text_low, ("apprentice", "trainee", "intern")):
        return "apprentice"
    if _has_any(text_low, ("constable", "sub inspector", "police", "firefighter", "guard", "agniveer", "soldier", "sailor", "airmen", "bsf", "crpf", "cisf")):
        return "police_defence"
    if _has_any(text_low, ("nurse", "nursing", "doctor", "medical officer", "pharmacist", "physician", "surgeon", "dentist", "ophthalmic", "paramedic", "mbbs")):
        return "medical"
    if _has_any(text_low, ("engineer", "je", "junior engineer", "architect", "technician", "technical", "scientist", "diploma", "b.tech")):
        return "engineering"
    if _has_any(text_low, ("professor", "lecturer", "teacher", "faculty", "pgt", "tgt", "prt", "tutor", "educator", "principal")):
        return "teaching"
    if _has_any(text_low, ("bank", "probationary officer", "generalist officer", "finance", "accountant", "auditor", "cashier", "insurance", "credit officer", "ao")):
        return "banking_finance"
    if _has_any(text_low, ("railway", "rrb", "ntpc", "alp", "station master", "goods guard", "trackman", "loco pilot")):
        return "railway_ops"
    if _has_any(text_low, ("advocate", "legal", "judicial", "judge", "law officer", "public prosecutor", "law reporter")):
        return "legal"
    if _has_any(text_low, ("clerk", "assistant", "typist", "stenographer", "mts", "peon", "attendant", "data entry", "operator", "junior associate", "ldc", "udc")):
        return "clerical"
    if _has_any(text_low, ("product manager", "designer", "ux", "customer support", "operations", "sales", "marketing", "solutions", "consultant", "success manager")):
        return "product_design"
    if _has_any(text_low, ("officer", "manager", "director", "executive", "inspector", "collector", "civil service", "aso", "ocs", "ias", "oas", "supervisor", "coordinator", "commissioner", "fellow", "research officer", "young professional")):
        return "administrative"
    return "general"


def _classify_qualification(text_low: str) -> str:
    if _has_any(text_low, ("mbbs", "bds", "nursing", "gnm", "anm", "b.pharm", "m.pharm", "medical degree")):
        return "medical"
    if _has_any(text_low, ("b.tech", "b.e", "engineering degree", "m.tech")):
        return "engineering"
    if _has_any(text_low, ("m.sc", "m.a", "m.com", "mba", "mca", "post graduate", "postgraduate", "phd", "master")):
        return "postgraduate"
    if _has_any(text_low, ("iti", "diploma", "polytechnic", "apprentice")):
        return "iti_diploma"
    if _has_any(text_low, ("10th", "matric", "sslc", "high school", "8th pass")):
        return "10th"
    if _has_any(text_low, ("12th", "+2", "intermediate", "hsc", "higher secondary")):
        return "12th"
    if _has_any(text_low, ("graduate", "degree", "bachelor", "b.sc", "b.com", "b.a", "bba", "bca", "any degree")):
        return "graduate"
    return "any"


def _classify_apply_mode(text_low: str) -> str:
    if "walk-in" in text_low or "walk in" in text_low:
        return "walk_in"
    if "offline" in text_low or "speed post" in text_low or "by post" in text_low:
        return "offline"
    return "online"


def _to_bilingual(mapping: Dict[str, Tuple[str, str]], key: str) -> BilingualText:
    en_val, od_val = mapping.get(key, mapping.get("any", ("General", "ସାଧାରଣ")))
    return BilingualText(en=en_val, od=od_val)


def _portal_models() -> List[JobPortalLink]:
    return [
        JobPortalLink(
            key=p["key"],
            name=BilingualText(en=p["name"][0], od=p["name"][1]),
            url=p["url"],
            scope=p["scope"],
            sector=p["sector"],
        )
        for p in JOB_PORTALS
    ]


def _orm_to_response(row: JobListingORM) -> JobListingResponse:
    return JobListingResponse(
        id=row.id,
        title=row.title,
        organization=row.organization,
        summary=row.summary,
        url=row.url,
        source_name=row.source_name,
        official_url=row.official_url,
        advt_no=row.advt_no,
        scope=row.scope,
        sector=row.sector,
        sector_label=_to_bilingual(SECTOR_LABELS, row.sector),
        role_category=row.role_category,
        role_label=_to_bilingual(ROLE_LABELS, row.role_category),
        qualification=row.qualification,
        qualification_label=_to_bilingual(QUALIFICATION_LABELS, row.qualification),
        district_slug=row.district_slug,
        vacancies=row.vacancies,
        age_min=row.age_min,
        age_max=row.age_max,
        salary_info=row.salary_info,
        apply_mode=row.apply_mode,
        status=row.status,
        start_date=row.start_date,
        last_date=row.last_date,
        exam_date=row.exam_date,
        is_verified=row.is_verified,
        is_featured=row.is_featured,
        published_at=row.published_at,
    )


async def seed_verified_jobs(db: AsyncSession) -> int:
    """Idempotently upsert curated verified recruitment notices into `job_listings`."""
    changed = 0
    for item in VERIFIED_JOBS:
        t_hash = _title_hash(item["title"])
        existing = (
            await db.execute(
                select(JobListingORM).where(
                    or_(JobListingORM.url == item["url"], JobListingORM.title_hash == t_hash)
                )
            )
        ).scalar_one_or_none()

        if existing is None:
            db.add(
                JobListingORM(
                    url=item["url"],
                    title_hash=t_hash,
                    title=item["title"],
                    organization=item["organization"],
                    summary=item["summary"],
                    source_name=item["source_name"],
                    official_url=item.get("official_url"),
                    advt_no=item.get("advt_no"),
                    scope=item["scope"],
                    sector=item["sector"],
                    role_category=item["role_category"],
                    qualification=item["qualification"],
                    district_slug=item.get("district_slug"),
                    vacancies=item.get("vacancies"),
                    age_min=item.get("age_min"),
                    age_max=item.get("age_max"),
                    salary_info=item.get("salary_info"),
                    apply_mode=item.get("apply_mode", "online"),
                    status=item.get("status", "open"),
                    start_date=item.get("start_date"),
                    last_date=item.get("last_date"),
                    exam_date=item.get("exam_date"),
                    is_verified=True,
                    is_featured=bool(item.get("is_featured", False)),
                    is_curated=True,
                    published_at=item["published_at"],
                )
            )
            changed += 1
        else:
            existing.title = item["title"]
            existing.organization = item["organization"]
            existing.summary = item["summary"]
            existing.source_name = item["source_name"]
            existing.official_url = item.get("official_url")
            existing.advt_no = item.get("advt_no")
            existing.scope = item["scope"]
            existing.sector = item["sector"]
            existing.role_category = item["role_category"]
            existing.qualification = item["qualification"]
            existing.district_slug = item.get("district_slug")
            existing.vacancies = item.get("vacancies")
            existing.age_min = item.get("age_min")
            existing.age_max = item.get("age_max")
            existing.salary_info = item.get("salary_info")
            existing.apply_mode = item.get("apply_mode", "online")
            existing.status = item.get("status", "open")
            existing.start_date = item.get("start_date")
            existing.last_date = item.get("last_date")
            existing.exam_date = item.get("exam_date")
            existing.is_verified = True
            existing.is_featured = bool(item.get("is_featured", False))
            existing.is_curated = True

    await db.commit()
    if changed:
        cache.delete_prefix("jobs:")
    return changed


async def _fetch_job_feed(client: httpx.AsyncClient, feed: JobFeedSource) -> List[Dict[str, Any]]:
    try:
        resp = await get_with_retry(
            client,
            feed.url,
            headers={"User-Agent": "OdiaPulse/1.0 (+https://odiapulse.local)"},
            retries=1,
        )
        if resp.status_code != 200:
            logger.warning("Job feed %s returned HTTP %d", feed.name, resp.status_code)
            return []

        parsed = await asyncio.to_thread(feedparser.parse, resp.text)
        today = date.today()
        results: List[Dict[str, Any]] = []

        for entry in parsed.entries[: feed.limit]:
            link = (entry.get("link") or "").strip()
            title = _clean_html(entry.get("title") or "", max_len=360)
            if not link or not title:
                continue
            if _ROUNDUP_RE.search(title) or _NON_JOB_RE.search(title):
                continue

            raw_summary = entry.get("summary") or entry.get("description") or ""
            summary = _clean_html(raw_summary, max_len=240)
            combined = f"{title} {summary}"
            combined_low = combined.lower()

            last_dt = _extract_last_date(combined)
            # Drop already-expired postings discovered in feeds
            if last_dt is not None and last_dt < today:
                continue

            scope = _classify_scope(combined_low)
            # Keep portal strictly Odisha-only
            if scope != "odisha":
                continue
            # Filter out generic macro news articles from Google News that aren't job notices
            if feed.name.startswith("Google News") and not _has_any(
                combined_low,
                (
                    "recruitment", "vacancy", "vacancies", "hiring", "apply", "walk-in", "walkin",
                    "posts", "job", "jobs", "admit card", "exam date", "notification", "notice",
                    "internship", "apprentice", "trainee", "careers", "opening", "openings",
                ),
            ):
                continue
            if _has_any(combined_low, ("investment proposal", "crore investment", "return question paper", "paper leak")):
                continue
            sector = _classify_sector(combined_low, scope)
            role_category = _classify_role(combined_low)
            qualification = _classify_qualification(combined_low)
            age_min, age_max = _extract_age(combined)
            official_url = _match_official_url(combined_low)
            district_slug = detect_district_slug(title, summary) if scope == "odisha" else None

            results.append(
                {
                    "url": link[:700],
                    "title_hash": _title_hash(title),
                    "title": title,
                    "organization": _extract_organization(title),
                    "summary": summary or f"Recruitment update via {feed.name}. Verify details on the official portal.",
                    "source_name": feed.name,
                    "official_url": official_url,
                    "advt_no": None,
                    "scope": scope,
                    "sector": sector,
                    "role_category": role_category,
                    "qualification": qualification,
                    "district_slug": district_slug,
                    "vacancies": _extract_vacancies(combined),
                    "age_min": age_min,
                    "age_max": age_max,
                    "salary_info": None,
                    "apply_mode": _classify_apply_mode(combined_low),
                    "status": "open",
                    "start_date": None,
                    "last_date": last_dt,
                    "exam_date": None,
                    "is_verified": bool(official_url),
                    "is_featured": False,
                    "is_curated": False,
                    "published_at": _parse_pub_date(entry),
                }
            )
        return results
    except Exception as exc:
        logger.warning("Job feed %s failed: %s", feed.name, exc)
        return []


_ELIGIBLE_GEO_RE = re.compile(
    r"\b(india|apac|worldwide|anywhere|global|asia|remote\s*-\s*global|bhubaneswar|odisha)\b",
    re.IGNORECASE,
)


def _parse_iso_pub_date(raw: Any) -> datetime:
    if isinstance(raw, (int, float)):
        try:
            return datetime.fromtimestamp(raw, tz=timezone.utc)
        except Exception:
            return datetime.now(timezone.utc)
    if isinstance(raw, str) and raw.strip():
        try:
            val = raw.strip().replace("Z", "+00:00")
            dt = datetime.fromisoformat(val)
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=timezone.utc)
            return dt
        except Exception:
            pass
    return datetime.now(timezone.utc)


async def _fetch_jobicy_feed(client: httpx.AsyncClient) -> List[Dict[str, Any]]:
    """Fetch India/APAC-eligible remote tech & IT jobs from Jobicy's public JSON API."""
    url = "https://jobicy.com/api/v2/remote-jobs?count=50&geo=india"
    try:
        resp = await get_with_retry(
            client, url, headers={"User-Agent": "OdiaPulse/1.0 (+https://odiapulse.local)"}, retries=1
        )
        if resp.status_code != 200:
            return []
        jobs = resp.json().get("jobs", []) or []
        results: List[Dict[str, Any]] = []
        for item in jobs:
            geo = str(item.get("jobGeo") or "").strip()
            if geo and not _ELIGIBLE_GEO_RE.search(geo):
                continue
            link = str(item.get("url") or "").strip()
            raw_title = _clean_html(str(item.get("jobTitle") or ""), max_len=240)
            company = _clean_html(str(item.get("companyName") or "Remote Employer"), max_len=120)
            if not link or not raw_title:
                continue
            excerpt = _clean_html(str(item.get("jobExcerpt") or item.get("jobDescription") or ""), max_len=220)
            industries = item.get("jobIndustry") or []
            ind_text = ", ".join(str(x) for x in industries if x) if isinstance(industries, list) else str(industries)
            level = str(item.get("jobLevel") or "").strip()
            combined_low = f"{raw_title} {ind_text} {excerpt} {company}".lower()
            is_odisha = _has_any(f"{geo} {raw_title} {excerpt}".lower(), ("odisha", "bhubaneswar", "cuttack"))
            role = _classify_role(combined_low)
            if role == "general":
                role = "software_it" if _has_any(combined_low, _IT_TERMS) else "product_design"
            prefix = f"{geo or 'Remote / India'}"
            if level and level.lower() not in ("any", ""):
                prefix += f" · {level}"
            salary_min = item.get("salaryMin")
            salary_max = item.get("salaryMax")
            currency = item.get("salaryCurrency") or ""
            salary_info = None
            if salary_min and salary_max:
                salary_info = f"{currency} {salary_min}–{salary_max}".strip()
            results.append(
                {
                    "url": link[:700],
                    "title_hash": _title_hash(f"{company}-{raw_title}"),
                    "title": f"{raw_title} — {company}"[:380],
                    "organization": company,
                    "summary": f"[{prefix}] {excerpt}"[:240],
                    "source_name": "Jobicy Remote (India)",
                    "official_url": link[:700],
                    "advt_no": None,
                    "scope": "odisha" if is_odisha else "all_india",
                    "sector": "it_software",
                    "role_category": role,
                    "qualification": "graduate",
                    "district_slug": "khordha" if "bhubaneswar" in combined_low else None,
                    "vacancies": None,
                    "age_min": None,
                    "age_max": None,
                    "salary_info": salary_info,
                    "apply_mode": "online",
                    "status": "open",
                    "start_date": None,
                    "last_date": None,
                    "exam_date": None,
                    "is_verified": True,
                    "is_featured": False,
                    "is_curated": False,
                    "published_at": _parse_iso_pub_date(item.get("pubDate")),
                }
            )
        return results
    except Exception as exc:
        logger.warning("Jobicy feed failed: %s", exc)
        return []


async def _fetch_remotive_feed(client: httpx.AsyncClient) -> List[Dict[str, Any]]:
    """Fetch Worldwide / India-eligible remote IT & tech jobs from Remotive's public API."""
    url = "https://remotive.com/api/remote-jobs?limit=35"
    try:
        resp = await get_with_retry(
            client, url, headers={"User-Agent": "OdiaPulse/1.0 (+https://odiapulse.local)"}, retries=1
        )
        if resp.status_code != 200:
            return []
        jobs = resp.json().get("jobs", []) or []
        results: List[Dict[str, Any]] = []
        for item in jobs:
            loc = str(item.get("candidate_required_location") or "").strip()
            if not loc or not _ELIGIBLE_GEO_RE.search(loc):
                continue
            link = str(item.get("url") or "").strip()
            raw_title = _clean_html(str(item.get("title") or ""), max_len=240)
            company = _clean_html(str(item.get("company_name") or "Remote Employer"), max_len=120)
            if not link or not raw_title:
                continue
            cat = str(item.get("category") or "")
            excerpt = _clean_html(str(item.get("description") or ""), max_len=200)
            combined_low = f"{raw_title} {cat} {excerpt}".lower()
            role = _classify_role(combined_low)
            if role == "general":
                role = "software_it" if "software" in combined_low or "dev" in combined_low else "product_design"
            results.append(
                {
                    "url": link[:700],
                    "title_hash": _title_hash(f"{company}-{raw_title}"),
                    "title": f"{raw_title} — {company}"[:380],
                    "organization": company,
                    "summary": f"[{loc}] {excerpt}"[:240],
                    "source_name": "Remotive Remote",
                    "official_url": link[:700],
                    "advt_no": None,
                    "scope": "all_india",
                    "sector": "it_software",
                    "role_category": role,
                    "qualification": "any",
                    "district_slug": None,
                    "vacancies": None,
                    "age_min": None,
                    "age_max": None,
                    "salary_info": str(item.get("salary") or "")[:140] or None,
                    "apply_mode": "online",
                    "status": "open",
                    "start_date": None,
                    "last_date": None,
                    "exam_date": None,
                    "is_verified": True,
                    "is_featured": False,
                    "is_curated": False,
                    "published_at": _parse_iso_pub_date(item.get("publication_date")),
                }
            )
        return results
    except Exception as exc:
        logger.warning("Remotive feed failed: %s", exc)
        return []


async def _fetch_himalayas_feed(client: httpx.AsyncClient) -> List[Dict[str, Any]]:
    """Fetch India/global remote IT jobs from Himalayas public API."""
    url = "https://himalayas.app/jobs/api?limit=50"
    try:
        resp = await get_with_retry(
            client, url, headers={"User-Agent": "OdiaPulse/1.0 (+https://odiapulse.local)"}, retries=1
        )
        if resp.status_code != 200:
            return []
        jobs = resp.json().get("jobs", []) or []
        results: List[Dict[str, Any]] = []
        for item in jobs:
            restrictions = item.get("locationRestrictions") or []
            if restrictions and not any(
                "india" in str(r).lower() or "worldwide" in str(r).lower() for r in restrictions
            ):
                continue
            link = str(item.get("applicationLink") or item.get("guid") or "").strip()
            raw_title = _clean_html(str(item.get("title") or ""), max_len=240)
            company = _clean_html(str(item.get("companyName") or "Remote Employer"), max_len=120)
            if not link or not raw_title:
                continue
            excerpt = _clean_html(str(item.get("excerpt") or item.get("description") or ""), max_len=210)
            combined_low = f"{raw_title} {excerpt}".lower()
            loc_label = "India Eligible" if restrictions else "Worldwide Remote"
            role = _classify_role(combined_low)
            if role == "general":
                role = "software_it" if _has_any(combined_low, _IT_TERMS) else "product_design"
            results.append(
                {
                    "url": link[:700],
                    "title_hash": _title_hash(f"{company}-{raw_title}"),
                    "title": f"{raw_title} — {company}"[:380],
                    "organization": company,
                    "summary": f"[{loc_label}] {excerpt}"[:240],
                    "source_name": "Himalayas Remote",
                    "official_url": link[:700],
                    "advt_no": None,
                    "scope": "all_india",
                    "sector": "it_software",
                    "role_category": role,
                    "qualification": "any",
                    "district_slug": None,
                    "vacancies": None,
                    "age_min": None,
                    "age_max": None,
                    "salary_info": None,
                    "apply_mode": "online",
                    "status": "open",
                    "start_date": None,
                    "last_date": None,
                    "exam_date": None,
                    "is_verified": True,
                    "is_featured": False,
                    "is_curated": False,
                    "published_at": _parse_iso_pub_date(item.get("pubDate")),
                }
            )
        return results
    except Exception as exc:
        logger.warning("Himalayas feed failed: %s", exc)
        return []


async def _fetch_csm_tech_jobs(client: httpx.AsyncClient) -> List[Dict[str, Any]]:
    """Fetch live Bhubaneswar openings directly from CSM Technologies' public career listing."""
    url = "https://www.csm.tech/explore-openings"
    try:
        resp = await get_with_retry(
            client, url, headers={"User-Agent": "OdiaPulse/1.0 (+https://odiapulse.local)"}, retries=1
        )
        if resp.status_code != 200:
            return []
        detail_urls = sorted(
            set(re.findall(r"https://www\.csm\.tech/job-details/[a-z0-9\-]+", resp.text, re.I))
        )[:12]
        results: List[Dict[str, Any]] = []
        for d_url in detail_urls:
            try:
                dr = await get_with_retry(
                    client, d_url, headers={"User-Agent": "OdiaPulse/1.0 (+https://odiapulse.local)"}, retries=0
                )
                if dr.status_code != 200:
                    continue
                plain = " ".join(re.sub(r"<[^>]+>", " ", dr.text).split())
                ref_match = re.search(r"Ref\.\s*([A-Z0-9]+)\s*(.{0,260}?)Apply", plain)
                if not ref_match:
                    continue
                snippet = ref_match.group(2)
                if "bhubaneswar" not in snippet.lower() and "odisha" not in snippet.lower():
                    continue
                title_match = re.search(r"<title>(.*?)</title>", dr.text, re.S)
                raw_title = _clean_html(
                    (title_match.group(1) if title_match else "").replace("CSM is Hiring |", "").strip(),
                    max_len=160,
                )
                if not raw_title:
                    continue
                results.append(
                    {
                        "url": d_url[:700],
                        "title_hash": _title_hash(f"CSM Technologies — {raw_title} (Bhubaneswar)"),
                        "title": f"CSM Technologies — {raw_title} (Bhubaneswar)",
                        "organization": "CSM Technologies",
                        "summary": _clean_html(f"Ref. {ref_match.group(1)} · {snippet}", max_len=240),
                        "source_name": "CSM Technologies Careers",
                        "official_url": d_url[:700],
                        "advt_no": ref_match.group(1),
                        "scope": "odisha",
                        "sector": "it_software",
                        "role_category": _classify_role(raw_title.lower()),
                        "qualification": "engineering",
                        "district_slug": "khordha",
                        "vacancies": _extract_vacancies(snippet),
                        "age_min": None,
                        "age_max": None,
                        "salary_info": None,
                        "apply_mode": "online",
                        "status": "open",
                        "start_date": None,
                        "last_date": None,
                        "exam_date": None,
                        "is_verified": True,
                        "is_featured": False,
                        "is_curated": False,
                        "published_at": datetime.now(timezone.utc),
                    }
                )
            except Exception:
                continue
        return results
    except Exception as exc:
        logger.warning("CSM Tech live feed failed: %s", exc)
        return []


async def refresh_job_feeds(db: AsyncSession) -> int:
    """Fetch Odisha-only recruitment notifications from public RSS feeds + CSM Tech live careers."""
    if _REFRESH_LOCK.locked():
        return 0

    async with _REFRESH_LOCK:
        async with acquire_http_client(httpx) as client:
            batches = await asyncio.gather(
                *[_fetch_job_feed(client, f) for f in JOB_FEEDS],
                _fetch_csm_tech_jobs(client),
                return_exceptions=True,
            )
        candidates: List[Dict[str, Any]] = []
        for batch in batches:
            if isinstance(batch, list):
                candidates.extend(batch)

        if not candidates:
            return 0

        existing_urls = set((await db.execute(select(JobListingORM.url))).scalars().all())
        existing_hashes = set((await db.execute(select(JobListingORM.title_hash))).scalars().all())
        curated_keys = set(
            (
                await db.execute(
                    select(JobListingORM.official_url, JobListingORM.vacancies).where(
                        JobListingORM.is_curated.is_(True),
                        JobListingORM.official_url.is_not(None),
                        JobListingORM.vacancies.is_not(None),
                    )
                )
            ).all()
        )

        inserted = 0
        for item in candidates:
            if item["url"] in existing_urls or item["title_hash"] in existing_hashes:
                continue
            # Avoid duplicating a curated official notice that appears in an RSS feed with the same portal & vacancy count
            if (
                item.get("official_url")
                and item.get("vacancies") is not None
                and (item["official_url"], item["vacancies"]) in curated_keys
            ):
                continue
            existing_urls.add(item["url"])
            existing_hashes.add(item["title_hash"])
            db.add(JobListingORM(**item))
            inserted += 1

        # Remove any stale or non-Odisha non-curated listings so the portal stays strictly Odisha-only
        cutoff_pub = datetime.now(timezone.utc) - timedelta(days=45)
        cutoff_last = date.today() - timedelta(days=3)
        await db.execute(
            delete(JobListingORM).where(
                JobListingORM.is_curated.is_(False),
                or_(
                    JobListingORM.scope != "odisha",
                    JobListingORM.published_at < cutoff_pub,
                    and_(
                        JobListingORM.last_date.is_not(None),
                        JobListingORM.last_date < cutoff_last,
                    ),
                ),
            )
        )
        # Remove previously seeded non-Odisha curated rows if upgrading an existing DB
        curated_urls = {j["url"] for j in VERIFIED_JOBS}
        await db.execute(
            delete(JobListingORM).where(
                JobListingORM.is_curated.is_(True),
                JobListingORM.url.not_in(curated_urls),
            )
        )

        await db.commit()
        cache.delete_prefix("jobs:")
        return inserted


async def query_jobs(
    db: AsyncSession,
    *,
    q: Optional[str] = None,
    scope: Optional[str] = None,
    sector: Optional[str] = None,
    role: Optional[str] = None,
    qualification: Optional[str] = None,
    age: Optional[int] = None,
    age_relaxation: int = 0,
    apply_mode: Optional[str] = None,
    district: Optional[str] = None,
    closing_soon: bool = False,
    verified_only: bool = False,
    sort: str = "relevance",
    page: int = 1,
    page_size: int = 24,
) -> JobListResponse:
    """Query active job listings with comprehensive filtering and live facet counts."""
    today = date.today()
    soon_cutoff = today + timedelta(days=14)
    active_filter = and_(
        JobListingORM.scope == "odisha",
        or_(JobListingORM.last_date.is_(None), JobListingORM.last_date >= today),
    )

    # Global stats & facets across all currently active listings
    stats_row = (
        await db.execute(
            select(
                func.count(JobListingORM.id),
                func.sum(case((JobListingORM.scope == "odisha", 1), else_=0)),
                func.sum(case((JobListingORM.is_verified.is_(True), 1), else_=0)),
                func.coalesce(func.sum(JobListingORM.vacancies), 0),
                func.sum(
                    case(
                        (
                            and_(
                                JobListingORM.last_date.is_not(None),
                                JobListingORM.last_date >= today,
                                JobListingORM.last_date <= soon_cutoff,
                            ),
                            1,
                        ),
                        else_=0,
                    )
                ),
            ).where(active_filter)
        )
    ).one()

    stats = JobStatsResponse(
        total_active=int(stats_row[0] or 0),
        odisha_count=int(stats_row[1] or 0),
        verified_count=int(stats_row[2] or 0),
        total_vacancies=int(stats_row[3] or 0),
        closing_soon_count=int(stats_row[4] or 0),
    )

    sector_rows = (
        await db.execute(
            select(JobListingORM.sector, func.count(JobListingORM.id))
            .where(active_filter)
            .group_by(JobListingORM.sector)
        )
    ).all()
    role_rows = (
        await db.execute(
            select(JobListingORM.role_category, func.count(JobListingORM.id))
            .where(active_filter)
            .group_by(JobListingORM.role_category)
        )
    ).all()
    qual_rows = (
        await db.execute(
            select(JobListingORM.qualification, func.count(JobListingORM.id))
            .where(active_filter)
            .group_by(JobListingORM.qualification)
        )
    ).all()

    filters = [active_filter]
    if scope in ("odisha", "all_india"):
        filters.append(JobListingORM.scope == scope)
    if sector:
        filters.append(JobListingORM.sector == sector)
    if role:
        filters.append(JobListingORM.role_category == role)
    if qualification:
        filters.append(JobListingORM.qualification == qualification)
    if apply_mode in ("online", "offline", "walk_in"):
        filters.append(JobListingORM.apply_mode == apply_mode)
    if district:
        filters.append(or_(JobListingORM.district_slug == district, JobListingORM.district_slug.is_(None)))
        filters.append(JobListingORM.scope == "odisha")
    if closing_soon:
        filters.append(JobListingORM.last_date.is_not(None))
        filters.append(JobListingORM.last_date <= soon_cutoff)
    if verified_only:
        filters.append(JobListingORM.is_verified.is_(True))
    if age is not None:
        relax = max(0, min(age_relaxation, 15))
        filters.append(or_(JobListingORM.age_min.is_(None), JobListingORM.age_min <= age))
        filters.append(or_(JobListingORM.age_max.is_(None), JobListingORM.age_max + relax >= age))
    if q:
        pattern = f"%{q.strip()}%"
        filters.append(
            or_(
                JobListingORM.title.ilike(pattern),
                JobListingORM.organization.ilike(pattern),
                JobListingORM.summary.ilike(pattern),
                JobListingORM.advt_no.ilike(pattern),
            )
        )

    total = int(
        (await db.execute(select(func.count(JobListingORM.id)).where(*filters))).scalar_one() or 0
    )

    if sort == "deadline":
        order_clauses = [
            case((JobListingORM.last_date.is_(None), 1), else_=0),
            JobListingORM.last_date.asc(),
            desc(JobListingORM.published_at),
        ]
    elif sort == "vacancies":
        order_clauses = [
            case((JobListingORM.vacancies.is_(None), 1), else_=0),
            desc(JobListingORM.vacancies),
            desc(JobListingORM.published_at),
        ]
    elif sort == "latest":
        order_clauses = [desc(JobListingORM.published_at), desc(JobListingORM.is_featured)]
    else:
        # Default "relevance": curated verified Odisha posts first, then verified All-India, then latest
        order_clauses = [
            desc(JobListingORM.is_featured),
            case((JobListingORM.scope == "odisha", 0), else_=1),
            desc(JobListingORM.is_verified),
            desc(JobListingORM.published_at),
        ]

    offset = (max(page, 1) - 1) * page_size
    rows = (
        await db.execute(
            select(JobListingORM).where(*filters).order_by(*order_clauses).offset(offset).limit(page_size)
        )
    ).scalars().all()

    return JobListResponse(
        total=total,
        page=page,
        page_size=page_size,
        stats=stats,
        sector_counts={k: int(v) for k, v in sector_rows},
        role_counts={k: int(v) for k, v in role_rows},
        qualification_counts={k: int(v) for k, v in qual_rows},
        jobs=[_orm_to_response(r) for r in rows],
        portals=_portal_models(),
    )
