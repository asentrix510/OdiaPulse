"""Odisha Utility Hub API routes."""

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Query

from app.location.services import get_district_or_default
from app.utilities.schemas import (
    CurrencyRatesResponse,
    GovernmentSchemeItem,
    HelplineItem,
    UtilityHubOverviewResponse,
)
from app.utilities.services import (
    ODISHA_HELPLINES,
    ODISHA_SCHEMES,
    get_currency_rates,
    get_utilities_overview,
)

router = APIRouter(prefix="/utilities", tags=["Odisha Utility Hub"])


@router.get("/overview", response_model=UtilityHubOverviewResponse)
async def utilities_overview(
    district: Optional[str] = Query(default=None),
) -> UtilityHubOverviewResponse:
    """Get Odisha Utility Hub overview (currency rates, Odisha govt schemes, helplines)."""
    d = get_district_or_default(district)
    return await get_utilities_overview(d.slug)


@router.get("/currency", response_model=CurrencyRatesResponse)
async def currency_rates() -> CurrencyRatesResponse:
    """Get INR exchange rates against major currencies."""
    return await get_currency_rates()


@router.get("/schemes", response_model=list[GovernmentSchemeItem])
async def government_schemes(
    category: Optional[str] = Query(default=None, description="women_welfare | agriculture | health"),
) -> list[GovernmentSchemeItem]:
    """List curated Odisha government welfare schemes."""
    if category:
        cat = category.strip().lower()
        return [s for s in ODISHA_SCHEMES if s.category == cat]
    return ODISHA_SCHEMES


@router.get("/helplines", response_model=list[HelplineItem])
async def emergency_helplines() -> list[HelplineItem]:
    """List essential Odisha citizen & emergency helplines."""
    return ODISHA_HELPLINES
