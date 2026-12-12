"""Pydantic schemas for Odisha News endpoints."""

from __future__ import annotations

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel

from app.common import BilingualText


class NewsCategoryItem(BaseModel):
    """Supported news category with bilingual display label."""

    key: str
    label: BilingualText


class NewsArticleResponse(BaseModel):
    """Serialized regional or national news article."""

    id: int
    title: str
    summary: str
    url: str
    source_name: str
    category: str
    category_label: BilingualText
    district_slug: Optional[str] = None
    language: str
    image_url: Optional[str] = None
    published_at: datetime
    is_fallback: bool = False


class NewsListResponse(BaseModel):
    """Paginated news feed response."""

    total: int
    page: int
    page_size: int
    categories: List[NewsCategoryItem]
    articles: List[NewsArticleResponse]
