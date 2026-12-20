"""Utility Hub services: Frankfurter/ECB currency rates, Odisha schemes, and helplines."""

from __future__ import annotations

import asyncio
import logging
from datetime import datetime
from typing import List

import httpx

from app.cache import cache
from app.calendar.engine.astronomy import IST
from app.common import BilingualText
from app.config import get_settings
from app.http_client import acquire_http_client, get_with_retry

logger = logging.getLogger("odiapulse.utilities")
_CURRENCY_LOCK = asyncio.Lock()
from app.utilities.schemas import (
    CurrencyRateItem,
    CurrencyRatesResponse,
    GovernmentSchemeItem,
    HelplineItem,
    UtilityHubOverviewResponse,
)

CURRENCY_NAMES = {
    "USD": ("US Dollar", "ଆମେରିକୀୟ ଡଲାର"),
    "EUR": ("Euro", "ୟୁରୋ"),
    "GBP": ("British Pound", "ବ୍ରିଟିଶ ପାଉଣ୍ଡ"),
    "AED": ("UAE Dirham", "ୟୁଏଇ ଦିରହାମ"),
    "SGD": ("Singapore Dollar", "ସିଙ୍ଗାପୁର ଡଲାର"),
    "JPY": ("Japanese Yen", "ଜାପାନୀ ୟେନ୍"),
}

ODISHA_SCHEMES: List[GovernmentSchemeItem] = [
    GovernmentSchemeItem(
        slug="subhadra-yojana",
        name=BilingualText(en="Subhadra Yojana", od="ସୁଭଦ୍ରା ଯୋଜନା"),
        department=BilingualText(
            en="Women & Child Development Dept, Odisha",
            od="ମହିଳା ଓ ଶିଶୁ ବିକାଶ ବିଭାଗ, ଓଡ଼ିଶା",
        ),
        summary=BilingualText(
            en="Direct financial assistance scheme empowering eligible women across Odisha.",
            od="ଓଡ଼ିଶାର ଯୋଗ୍ୟ ମହିଳାମାନଙ୍କୁ ଆର୍ଥିକ ସଶକ୍ତିକରଣ ପାଇଁ ସିଧାସଳଖ ସହାୟତା ଯୋଜନା।",
        ),
        eligibility=BilingualText(
            en="Eligible women residents of Odisha aged 21–60 fulfilling scheme guidelines.",
            od="୨୧ ରୁ ୬୦ ବର୍ଷ ବୟସର ଯୋଗ୍ୟ ଓଡ଼ିଆ ମହିଳା।",
        ),
        benefit=BilingualText(
            en="₹10,000 per year in two ₹5,000 instalments directly via DBT.",
            od="ବାର୍ଷିକ ₹୧୦,୦୦୦ ଦୁଇଟି କିସ୍ତିରେ ସିଧାସଳଖ ବ୍ୟାଙ୍କ ଖାତାକୁ ପ୍ରଦାନ।",
        ),
        official_url="https://subhadra.odisha.gov.in/",
        category="women_welfare",
    ),
    GovernmentSchemeItem(
        slug="cm-kisan",
        name=BilingualText(en="CM-KISAN Odisha", od="ସିଏମ୍-କିଷାନ ଓଡ଼ିଶା"),
        department=BilingualText(
            en="Agriculture & Farmers' Empowerment Dept",
            od="କୃଷି ଓ କୃଷକ ସଶକ୍ତିକରଣ ବିଭାଗ",
        ),
        summary=BilingualText(
            en="Financial support for small, marginal, and landless agricultural households during Kharif and Rabi seasons.",
            od="କ୍ଷୁଦ୍ର, ନାମମାତ୍ର ଓ ଭୂମିହୀନ ଚାଷୀ ପରିବାରକୁ ଖରିଫ ଓ ରବି ଋତୁରେ ଆର୍ଥିକ ସହାୟତା।",
        ),
        eligibility=BilingualText(
            en="Small & marginal farmers and landless agricultural households in Odisha.",
            od="ଓଡ଼ିଶାର କ୍ଷୁଦ୍ର, ନାମମାତ୍ର ଓ ଭୂମିହୀନ କୃଷକ ପରିବାର।",
        ),
        benefit=BilingualText(
            en="Seasonal crop cultivation assistance and livelihood support.",
            od="ଚାଷ କାର୍ଯ୍ୟ ଓ ଜୀବିକା ପାଇଁ ଋତୁକାଳୀନ ଆର୍ଥିକ ସହାୟତା।",
        ),
        official_url="https://cmkisan.odisha.gov.in/",
        category="agriculture",
    ),
    GovernmentSchemeItem(
        slug="gopabandhu-jan-arogya",
        name=BilingualText(
            en="Gopabandhu Jan Arogya Yojana",
            od="ଗୋପବନ୍ଧୁ ଜନ ଆରୋଗ୍ୟ ଯୋଜନା",
        ),
        department=BilingualText(
            en="Health & Family Welfare Dept, Odisha",
            od="ସ୍ୱାସ୍ଥ୍ୟ ଓ ପରିବାର କଲ୍ୟାଣ ବିଭାଗ, ଓଡ଼ିଶା",
        ),
        summary=BilingualText(
            en="Cashless healthcare coverage for eligible families at empanelled hospitals.",
            od="ତାଲିକାଭୁକ୍ତ ଚିକିତ୍ସାଳୟରେ ଯୋଗ୍ୟ ପରିବାର ପାଇଁ ଦେୟମୁକ୍ତ ଚିକିତ୍ସା ସୁବିଧା।",
        ),
        eligibility=BilingualText(
            en="NFSA / SFSS ration card holding families in Odisha.",
            od="ଓଡ଼ିଶାର ଏନ୍ଏଫ୍ଏସ୍ଏ / ଏସ୍ଏଫ୍ଏସ୍ଏସ୍ ରାସନ କାର୍ଡଧାରୀ ପରିବାର।",
        ),
        benefit=BilingualText(
            en="Annual cashless treatment coverage with additional coverage for women members.",
            od="ବାର୍ଷିକ ଦେୟମୁକ୍ତ ଚିକିତ୍ସା ଓ ମହିଳା ସଦସ୍ୟଙ୍କ ପାଇଁ ଅତିରିକ୍ତ ସୁରକ୍ଷା।",
        ),
        official_url="https://health.odisha.gov.in/",
        category="health",
    ),
    GovernmentSchemeItem(
        slug="mission-shakti",
        name=BilingualText(en="Mission Shakti", od="ମିଶନ ଶକ୍ତି"),
        department=BilingualText(
            en="Department of Mission Shakti, Odisha",
            od="ମିଶନ ଶକ୍ତି ବିଭାଗ, ଓଡ଼ିଶା",
        ),
        summary=BilingualText(
            en="Empowering Women Self-Help Groups (WSHGs) with interest-free credit and enterprise support.",
            od="ମହିଳା ସ୍ୱୟଂ ସହାୟକ ଗୋଷ୍ଠୀ (SHG)ଙ୍କୁ ବିନା ସୁଧରେ ଋଣ ଓ ଉଦ୍ୟୋଗ ସହାୟତା।",
        ),
        eligibility=BilingualText(
            en="Registered Women Self-Help Groups across Odisha.",
            od="ଓଡ଼ିଶାର ପଞ୍ଜୀକୃତ ମହିଳା ସ୍ୱୟଂ ସହାୟକ ଗୋଷ୍ଠୀ।",
        ),
        benefit=BilingualText(
            en="Low/zero-interest bank linkage, market access and skill training.",
            od="ସହଜ ବ୍ୟାଙ୍କ ଋଣ, ବଜାର ସୁବିଧା ଓ ଦକ୍ଷତା ତାଲିମ।",
        ),
        official_url="https://missionshakti.odisha.gov.in/",
        category="women_welfare",
    ),
    GovernmentSchemeItem(
        slug="mamata-yojana",
        name=BilingualText(en="Mamata Yojana", od="ମମତା ଯୋଜନା"),
        department=BilingualText(
            en="Women & Child Development Dept, Odisha",
            od="ମହିଳା ଓ ଶିଶୁ ବିକାଶ ବିଭାଗ, ଓଡ଼ିଶା",
        ),
        summary=BilingualText(
            en="Maternity benefit scheme supporting nutrition and health of pregnant and lactating women.",
            od="ଗର୍ଭବତୀ ଓ ପ୍ରସୂତି ମହିଳାଙ୍କ ପୁଷ୍ଟି ଓ ସ୍ୱାସ୍ଥ୍ୟ ସୁରକ୍ଷା ପାଇଁ ମାତୃତ୍ୱ ସହାୟତା ଯୋଜନା।",
        ),
        eligibility=BilingualText(
            en="Pregnant and lactating women aged 19 years and above in Odisha.",
            od="୧୯ ବର୍ଷରୁ ଊର୍ଦ୍ଧ୍ୱ ଗର୍ଭବତୀ ଓ ପ୍ରସୂତି ମହିଳା।",
        ),
        benefit=BilingualText(
            en="Conditional cash support transferred to the beneficiary's bank account.",
            od="ମାତୃ ଓ ଶିଶୁ ସ୍ୱାସ୍ଥ୍ୟ ସେବା ସହ ଜଡ଼ିତ ସିଧାସଳଖ ଆର୍ଥିକ ସହାୟତା।",
        ),
        official_url="https://wcd.odisha.gov.in/",
        category="women_welfare",
    ),
]

ODISHA_HELPLINES: List[HelplineItem] = [
    HelplineItem(
        number="112",
        name=BilingualText(en="Emergency Response (Police / Fire / Rescue)", od="ଜରୁରୀକାଳୀନ ସହାୟତା (ପୋଲିସ / ଅଗ୍ନିଶମ)"),
        description=BilingualText(en="24x7 integrated emergency helpline across Odisha.", od="ସାରା ଓଡ଼ିଶାରେ ୨୪ ଘଣ୍ଟିଆ ଜରୁରୀକାଳୀନ ସେବା।"),
    ),
    HelplineItem(
        number="108",
        name=BilingualText(en="Emergency Ambulance", od="ଜରୁରୀକାଳୀନ ଆମ୍ବୁଲାନ୍ସ"),
        description=BilingualText(en="Free medical emergency ambulance service.", od="ଦେୟମୁକ୍ତ ଚିକିତ୍ସା ଆମ୍ବୁଲାନ୍ସ ସେବା।"),
    ),
    HelplineItem(
        number="181",
        name=BilingualText(en="Women Helpline Odisha", od="ମହିଳା ହେଲ୍ପଲାଇନ ଓଡ଼ିଶା"),
        description=BilingualText(en="24x7 support and counselling for women in distress.", od="ଅସୁବିଧାରେ ଥିବା ମହିଳାଙ୍କ ପାଇଁ ୨୪ ଘଣ୍ଟିଆ ସହାୟତା।"),
    ),
    HelplineItem(
        number="1070 / 1077",
        name=BilingualText(en="OSDMA Disaster Helpline", od="ଓଡ଼ିଶା ବିପର୍ଯ୍ୟୟ ପରିଚାଳନା ହେଲ୍ପଲାଇନ"),
        description=BilingualText(en="State (1070) & District (1077) cyclone/flood control room.", od="ରାଜ୍ୟ (୧୦୭୦) ଓ ଜିଲ୍ଲା (୧୦୭୭) ବାତ୍ୟା/ବନ୍ୟା ନିୟନ୍ତ୍ରଣ କକ୍ଷ।"),
    ),
    HelplineItem(
        number="1930",
        name=BilingualText(en="Cyber Crime Helpline", od="ସାଇବର କ୍ରାଇମ୍ ହେଲ୍ପଲାଇନ"),
        description=BilingualText(en="Report financial fraud and online cyber incidents promptly.", od="ଅନଲାଇନ୍ ଠକେଇ ଓ ସାଇବର ଅପରାଧ ଅଭିଯୋଗ ପାଇଁ।"),
    ),
    HelplineItem(
        number="104",
        name=BilingualText(en="Odisha Health Advisory (NHM)", od="ଓଡ଼ିଶା ସ୍ୱାସ୍ଥ୍ୟ ପରାମର୍ଶ"),
        description=BilingualText(en="Medical guidance, health schemes, and grievance line.", od="ଡାକ୍ତରୀ ପରାମର୍ଶ ଓ ସ୍ୱାସ୍ଥ୍ୟ ଯୋଜନା ସୂଚନା।"),
    ),
    HelplineItem(
        number="1098",
        name=BilingualText(en="Childline India", od="ଚାଇଲ୍ଡଲାଇନ ଶିଶୁ ସୁରକ୍ଷା"),
        description=BilingualText(en="24x7 protection and rescue for children in distress.", od="ଅସହାୟ ଶିଶୁଙ୍କ ସୁରକ୍ଷା ଓ ଉଦ୍ଧାର ପାଇଁ ୨୪ ଘଣ୍ଟିଆ ସେବା।"),
    ),
    HelplineItem(
        number="1912",
        name=BilingualText(en="Electricity Outage & Billing", od="ବିଦ୍ୟୁତ୍ ସେବା ଓ ଅଭିଯୋଗ"),
        description=BilingualText(en="TPCODL, TPWODL, TPSODL & TPNODL centralized helpline.", od="ସାରା ଓଡ଼ିଶାର ବିଦ୍ୟୁତ୍ ବିଭ୍ରାଟ ଓ ବିଲ୍ ଅଭିଯୋଗ ପାଇଁ।"),
    ),
    HelplineItem(
        number="155333",
        name=BilingualText(en="Krushi Samruddhi / Ama Krushi", od="କୃଷି ସମୃଦ୍ଧି / ଆମ କୃଷି"),
        description=BilingualText(en="Odisha agriculture advisory and crop management helpline.", od="ଓଡ଼ିଶାର ଚାଷୀଙ୍କ ପାଇଁ କୃଷି ପରାମର୍ଶ ସେବା।"),
    ),
    HelplineItem(
        number="1800-180-1551",
        name=BilingualText(en="Kisan Call Centre", od="କିଷାନ କଲ୍ ସେଣ୍ଟର"),
        description=BilingualText(en="National toll-free farming helpline in Odia and English.", od="ଓଡ଼ିଆ ଓ ଇଂରାଜୀରେ ଚାଷୀଙ୍କ ପାଇଁ ଦେୟମୁକ୍ତ ସହାୟତା।"),
    ),
    HelplineItem(
        number="1064",
        name=BilingualText(en="Odisha Vigilance Anti-Corruption", od="ଓଡ଼ିଶା ଭିଜିଲାନ୍ସ ହେଲ୍ପଲାଇନ"),
        description=BilingualText(en="Report bribery or corruption involving public offices.", od="ସରକାରୀ ଦୁର୍ନୀତି ଓ ଲାଞ୍ଚ ଅଭିଯୋଗ ଜଣାନ୍ତୁ।"),
    ),
    HelplineItem(
        number="1800-208-1414",
        name=BilingualText(en="Odisha Tourism (OTDC)", od="ଓଡ଼ିଶା ପର୍ଯ୍ୟଟନ ସହାୟତା"),
        description=BilingualText(en="Travel guidance, Panthanivas bookings, and tourist help.", od="ପର୍ଯ୍ୟଟନ ସୂଚନା ଓ ପାନ୍ଥନିବାସ ସହାୟତା।"),
    ),
]


async def get_currency_rates() -> CurrencyRatesResponse:
    """Fetch INR exchange rates from Frankfurter (ECB) API with caching and fallback."""
    settings = get_settings()
    cache_key = "utilities:currency:inr"
    cached = await cache.aget_model(cache_key, CurrencyRatesResponse)
    if cached is not None:
        return cached

    async with _CURRENCY_LOCK:
        cached_again = await cache.aget_model(cache_key, CurrencyRatesResponse)
        if cached_again is not None:
            return cached_again

        try:
            async with acquire_http_client(httpx) as client:
                resp = await get_with_retry(
                    client,
                    "https://api.frankfurter.app/latest",
                    params={"from": "INR", "to": "USD,EUR,GBP,AED,SGD,JPY"},
                )
                resp.raise_for_status()
                data = resp.json()

            raw_rates = data.get("rates", {})
            items: List[CurrencyRateItem] = []
            for code in ("USD", "EUR", "GBP", "AED", "SGD", "JPY"):
                rate = raw_rates.get(code)
                if rate and rate > 0:
                    en_name, od_name = CURRENCY_NAMES[code]
                    items.append(
                        CurrencyRateItem(
                            code=code,
                            name=BilingualText(en=en_name, od=od_name),
                            inr_per_unit=round(1.0 / float(rate), 2),
                        )
                    )
            result = CurrencyRatesResponse(
                base="INR",
                as_of_date=data.get("date", datetime.now(IST).date().isoformat()),
                source="frankfurter_ecb",
                is_fallback=False,
                rates=items,
            )
            await cache.aset_model(cache_key, result, ttl_seconds=settings.utilities_cache_ttl_seconds)
            return result
        except Exception as exc:
            logger.warning("Frankfurter FX rates unavailable (%s); serving fallback", exc)
            return CurrencyRatesResponse(
                base="INR",
                as_of_date=datetime.now(IST).date().isoformat(),
                source="offline_unavailable",
                is_fallback=True,
                rates=[],
            )


async def get_utilities_overview(district_slug: str = "khordha") -> UtilityHubOverviewResponse:
    """Return Utility Hub overview: currency rates, Odisha schemes, helplines, and official pointers."""
    slug = (district_slug or "khordha").strip().lower()
    cache_key = f"utilities:overview:{slug}"
    cached = await cache.aget_model(cache_key, UtilityHubOverviewResponse)
    if cached is not None:
        return cached

    currency = await get_currency_rates()
    overview = UtilityHubOverviewResponse(
        updated_at=datetime.now(IST),
        district_slug=slug,
        currency=currency,
        schemes=ODISHA_SCHEMES,
        helplines=ODISHA_HELPLINES,
        agri_mandi_note=BilingualText(
            en="Check official e-NAM (enam.gov.in) and Odisha Krushi portals for verified daily mandi prices in your district.",
            od="ଆପଣଙ୍କ ଜିଲ୍ଲାର ଦୈନିକ ମଣ୍ଡି ଦର ଜାଣିବା ପାଇଁ ସରକାରୀ e-NAM (enam.gov.in) ଓ ଓଡ଼ିଶା କୃଷି ପୋର୍ଟାଲ୍ ଦେଖନ୍ତୁ।",
        ),
        reference_notes={
            "odisha_gov": "https://odisha.gov.in/",
            "janasunani": "https://janasunani.odisha.gov.in/",
            "scholarship": "https://scholarship.odisha.gov.in/",
            "krushak_odisha": "https://krushak.odisha.gov.in/",
            "enam_portal": "https://enam.gov.in/web/dashboard/trade-data",
            "osdma": "https://www.osdma.org/",
        },
        disclaimer=None,
    )
    if not currency.is_fallback:
        await cache.aset_model(cache_key, overview, ttl_seconds=300)
    return overview
