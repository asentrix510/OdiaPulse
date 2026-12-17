"""Shared Pydantic response schemas used across OdiaPulse modules."""

from pydantic import BaseModel


class BilingualText(BaseModel):
    """Represents any user-facing text in both English and Odia."""

    en: str
    od: str


class HealthResponse(BaseModel):
    """Standard health-check payload."""

    status: str
    app: str
    version: str
    environment: str
    database: str
    cache: str = "memory"
    scheduler: str = "disabled"
