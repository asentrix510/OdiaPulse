"""Typed application configuration using pydantic-settings."""

from functools import lru_cache
from typing import List

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Loads settings from environment variables or `.env` with safe defaults."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_name: str = "OdiaPulse API"
    app_version: str = "1.0.0"
    environment: str = "development"
    debug: bool = True
    api_prefix: str = "/api/v1"

    # Database: SQLite async default locally, PostgreSQL-compatible via DATABASE_URL
    database_url: str = "sqlite+aiosqlite:///./odiapulse.db"

    # CORS origins allowed by the frontend dev/prod URLs
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000"

    # Cache TTLs (in seconds)
    redis_url: str = ""
    weather_cache_ttl_seconds: int = 1800
    news_cache_ttl_seconds: int = 1800
    utilities_cache_ttl_seconds: int = 3600

    # Web Push (VAPID)
    vapid_public_key: str = ""
    vapid_private_key: str = ""
    vapid_subject: str = "mailto:contact@odiapulse.local"

    # Scheduler settings (IST)
    enable_scheduler: bool = True
    news_refresh_minutes: int = 30
    notification_check_hour: int = 19
    notification_check_minute: int = 0

    # External HTTP timeout
    http_timeout_seconds: float = Field(default=10.0, gt=0)

    # Default Odisha locality (Khordha / Bhubaneswar)
    default_district_slug: str = "khordha"

    @property
    def cors_origin_list(self) -> List[str]:
        """Convert comma-separated CORS_ORIGINS into a clean list."""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    """Return a cached singleton Settings instance so `.env` is read once."""
    return Settings()
