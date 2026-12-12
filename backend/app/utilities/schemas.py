"""Pydantic schemas for Odisha Utility Hub."""

from __future__ import annotations

from datetime import datetime
from typing import Dict, List, Optional

from pydantic import BaseModel

from app.common import BilingualText


class CurrencyRateItem(BaseModel):
    code: str
    name: BilingualText
    inr_per_unit: float


class CurrencyRatesResponse(BaseModel):
    base: str = "INR"
    as_of_date: str
    source: str
    is_fallback: bool = False
    rates: List[CurrencyRateItem]


class GovernmentSchemeItem(BaseModel):
    slug: str
    name: BilingualText
    department: BilingualText
    summary: BilingualText
    eligibility: BilingualText
    benefit: BilingualText
    official_url: str
    category: str


class HelplineItem(BaseModel):
    number: str
    name: BilingualText
    description: BilingualText


class UtilityHubOverviewResponse(BaseModel):
    updated_at: datetime
    district_slug: str
    currency: CurrencyRatesResponse
    schemes: List[GovernmentSchemeItem]
    helplines: List[HelplineItem]
    agri_mandi_note: BilingualText
    reference_notes: Dict[str, str]
    disclaimer: Optional[BilingualText] = None
