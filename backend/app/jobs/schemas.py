"""Pydantic schemas for the OdiaPulse Jobs Portal API."""

from __future__ import annotations

from datetime import date, datetime
from typing import Dict, List, Optional

from pydantic import BaseModel

from app.common import BilingualText


class JobPortalLink(BaseModel):
    key: str
    name: BilingualText
    url: str
    scope: str  # odisha | all_india
    sector: str


class JobListingResponse(BaseModel):
    id: int
    title: str
    organization: str
    summary: str
    url: str
    source_name: str
    official_url: Optional[str] = None
    advt_no: Optional[str] = None

    scope: str
    employment_type: str = "govt"  # govt | private
    sector: str
    sector_label: BilingualText
    role_category: str
    role_label: BilingualText
    qualification: str
    qualification_label: BilingualText
    district_slug: Optional[str] = None

    vacancies: Optional[int] = None
    age_min: Optional[int] = None
    age_max: Optional[int] = None
    salary_info: Optional[str] = None
    apply_mode: str
    status: str
    start_date: Optional[date] = None
    last_date: Optional[date] = None
    exam_date: Optional[date] = None

    is_verified: bool
    is_featured: bool
    published_at: datetime


class JobStatsResponse(BaseModel):
    total_active: int
    odisha_count: int
    govt_count: int = 0
    private_count: int = 0
    verified_count: int
    total_vacancies: int
    closing_soon_count: int


class JobListResponse(BaseModel):
    total: int
    page: int
    page_size: int
    stats: JobStatsResponse
    sector_counts: Dict[str, int]
    role_counts: Dict[str, int]
    qualification_counts: Dict[str, int]
    jobs: List[JobListingResponse]
    portals: List[JobPortalLink]
