"""Typed application configuration using pydantic-settings."""

from functools import lru_cache
from typing import List, Literal, Optional
from pydantic import Field, field_validator, model_validator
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
    environment: Literal["development", "staging", "production"] = "development"
    debug: bool = True
    expose_docs: Optional[bool] = None
    admin_api_key: str = ""
    rate_limit_enabled: bool = True
    rate_limit_requests: int = Field(default=120, ge=1)
    rate_limit_window_seconds: int = Field(default=60, ge=1)
    log_level: str = "INFO"
    log_json: Optional[bool] = None
    trust_proxy_headers: bool = False
    api_prefix: str = "/api/v1"

    # Database: SQLite async default locally, PostgreSQL-compatible via DATABASE_URL
    database_url: str = "sqlite+aiosqlite:///./odiapulse.db"
    db_pool_size: int = Field(default=10, ge=1)
    db_max_overflow: int = Field(default=20, ge=0)
    db_pool_timeout: int = Field(default=30, ge=1)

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
    scheduler_mode: Literal["inprocess", "disabled"] = "inprocess"
    news_refresh_minutes: int = 30
    jobs_refresh_minutes: int = 30
    news_retention_days: int = Field(default=14, ge=1)
    notification_check_hour: int = 19
    notification_check_minute: int = 0

    # External HTTP timeout
    http_timeout_seconds: float = Field(default=10.0, gt=0)

    # Optional stock photo API keys (Openverse + Wikimedia work without any key)
    pexels_api_key: str = ""
    unsplash_access_key: str = ""

    # Default Odisha locality (Khordha / Bhubaneswar)
    default_district_slug: str = "khordha"

    @field_validator("database_url", mode="before")
    @classmethod
    def _normalize_postgres_driver(cls, value: object) -> object:
        """Normalize postgres:// or postgresql:// URLs (e.g. Neon/Supabase) to async psycopg3."""
        if not isinstance(value, str):
            return value
        url = value.strip()
        if url.startswith("postgres://"):
            return "postgresql+psycopg://" + url[len("postgres://") :]
        if url.startswith("postgresql://"):
            return "postgresql+psycopg://" + url[len("postgresql://") :]
        return url

    @field_validator("vapid_private_key", mode="before")
    @classmethod
    def _normalize_vapid_pem(cls, value: object) -> object:
        """Accept both multiline PEM and escaped single-line PEM strings from env UIs."""
        if not isinstance(value, str):
            return value
        cleaned = value.strip()
        if (cleaned.startswith("'") and cleaned.endswith("'")) or (
            cleaned.startswith('"') and cleaned.endswith('"')
        ):
            cleaned = cleaned[1:-1]
        return cleaned.replace("\\n", "\n").strip()

    @field_validator("expose_docs", "log_json", mode="before")
    @classmethod
    def _empty_str_to_none(cls, value: object) -> object:
        """Allow blank optional booleans in .env files to mean unset (None)."""
        if value == "":
            return None
        return value

    @model_validator(mode="after")
    def _enforce_production_guards(self) -> "Settings":
        """Disable debug and forbid wildcard CORS when ENVIRONMENT=production."""
        if self.environment == "production":
            self.debug = False
            if "*" in self.cors_origin_list:
                raise ValueError(
                    "Wildcard CORS origin '*' is not permitted when ENVIRONMENT=production"
                )
        return self

    @property
    def cors_origin_list(self) -> List[str]:
        """Convert comma-separated CORS_ORIGINS into clean origins without trailing slashes."""
        return [
            origin.strip().rstrip("/")
            for origin in self.cors_origins.split(",")
            if origin.strip()
        ]

    @property
    def should_expose_docs(self) -> bool:
        """Expose Swagger/ReDoc outside production unless explicitly overridden."""
        if self.expose_docs is not None:
            return self.expose_docs
        return self.environment != "production"

    @property
    def use_json_logs(self) -> bool:
        """Emit JSON structured logs in staging/production unless explicitly toggled."""
        if self.log_json is not None:
            return self.log_json
        return self.environment in ("staging", "production")

    @property
    def scheduler_active(self) -> bool:
        """Whether this process runs APScheduler jobs."""
        return self.enable_scheduler and self.scheduler_mode == "inprocess"


@lru_cache
def get_settings() -> Settings:
    """Return a cached singleton Settings instance so `.env` is read once."""
    return Settings()
