"""SQLAlchemy 2.0 ORM models for OdiaPulse."""

from __future__ import annotations

from datetime import date, datetime, timezone
from typing import Any, Optional

from sqlalchemy import (
    JSON,
    Boolean,
    Date,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.session import Base


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


class FestivalORM(Base):
    """Curated Odia festival or recurring lunar observance."""

    __tablename__ = "festivals"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    slug: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    name_en: Mapped[str] = mapped_column(String(200), nullable=False)
    name_od: Mapped[str] = mapped_column(String(200), nullable=False)
    category: Mapped[str] = mapped_column(String(50), index=True, nullable=False)
    duration_days: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    is_major: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_government_holiday: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    short_summary_en: Mapped[str] = mapped_column(Text, nullable=False)
    short_summary_od: Mapped[str] = mapped_column(Text, nullable=False)
    significance_en: Mapped[str] = mapped_column(Text, nullable=False)
    significance_od: Mapped[str] = mapped_column(Text, nullable=False)
    history_en: Mapped[str] = mapped_column(Text, default="", nullable=False)
    history_od: Mapped[str] = mapped_column(Text, default="", nullable=False)
    customs_en: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    customs_od: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    rituals_en: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    rituals_od: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    traditional_food_en: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    traditional_food_od: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    regional_variations_en: Mapped[str] = mapped_column(Text, default="", nullable=False)
    regional_variations_od: Mapped[str] = mapped_column(Text, default="", nullable=False)
    related_slugs: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    regions: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)

    occurrences: Mapped[list["FestivalOccurrenceORM"]] = relationship(
        back_populates="festival",
        cascade="all, delete-orphan",
    )


class FestivalOccurrenceORM(Base):
    """Specific Gregorian calendar date(s) when a festival occurs."""

    __tablename__ = "festival_occurrences"
    __table_args__ = (
        UniqueConstraint("festival_slug", "event_date", name="uq_festival_date"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    festival_slug: Mapped[str] = mapped_column(
        String(100),
        ForeignKey("festivals.slug", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    event_date: Mapped[date] = mapped_column(Date, index=True, nullable=False)
    end_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    year: Mapped[int] = mapped_column(Integer, index=True, nullable=False)
    odia_month: Mapped[str] = mapped_column(String(80), default="", nullable=False)
    tithi: Mapped[str] = mapped_column(String(120), default="", nullable=False)
    notes_en: Mapped[str] = mapped_column(Text, default="", nullable=False)
    notes_od: Mapped[str] = mapped_column(Text, default="", nullable=False)
    source: Mapped[str] = mapped_column(String(100), default="odia_panjika_verified", nullable=False)

    festival: Mapped["FestivalORM"] = relationship(back_populates="occurrences")


class NewsArticleORM(Base):
    """Aggregated Odisha & regional news item."""

    __tablename__ = "news_articles"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    url: Mapped[str] = mapped_column(String(700), unique=True, index=True, nullable=False)
    title_hash: Mapped[str] = mapped_column(String(64), index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    summary: Mapped[str] = mapped_column(Text, default="", nullable=False)
    source_name: Mapped[str] = mapped_column(String(120), nullable=False)
    category: Mapped[str] = mapped_column(String(60), index=True, nullable=False)
    district_slug: Mapped[Optional[str]] = mapped_column(String(60), index=True, nullable=True)
    language: Mapped[str] = mapped_column(String(10), default="en", nullable=False)
    image_url: Mapped[Optional[str]] = mapped_column(String(700), nullable=True)
    published_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True, nullable=False)
    fetched_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, nullable=False)
    is_fallback: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)


class PushSubscriptionORM(Base):
    """Anonymous browser Web Push subscription (no login/accounts in V1)."""

    __tablename__ = "push_subscriptions"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    endpoint: Mapped[str] = mapped_column(String(1000), unique=True, index=True, nullable=False)
    p256dh: Mapped[str] = mapped_column(String(500), nullable=False)
    auth: Mapped[str] = mapped_column(String(200), nullable=False)
    district_slug: Mapped[str] = mapped_column(String(60), default="khordha", nullable=False)
    language: Mapped[str] = mapped_column(String(10), default="od", nullable=False)
    preferences: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False
    )


class NotificationLogORM(Base):
    """Tracks sent notifications to prevent duplicate reminders."""

    __tablename__ = "notification_logs"
    __table_args__ = (
        UniqueConstraint("subscription_id", "event_key", "target_date", name="uq_notif_dedupe"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    subscription_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("push_subscriptions.id", ondelete="CASCADE"), nullable=False
    )
    event_key: Mapped[str] = mapped_column(String(150), nullable=False)
    target_date: Mapped[date] = mapped_column(Date, nullable=False)
    status: Mapped[str] = mapped_column(String(30), default="sent", nullable=False)
    sent_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, nullable=False)


class SchedulerLeaseORM(Base):
    """Distributed lease table ensuring only one worker runs a scheduled job at a time."""

    __tablename__ = "scheduler_leases"

    job_name: Mapped[str] = mapped_column(String(100), primary_key=True)
    owner_id: Mapped[str] = mapped_column(String(120), nullable=False)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False
    )


class JobListingORM(Base):
    """Verified Odisha & All-India government, PSU, banking, and public recruitment listing."""

    __tablename__ = "job_listings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    url: Mapped[str] = mapped_column(String(700), unique=True, index=True, nullable=False)
    title_hash: Mapped[str] = mapped_column(String(64), unique=True, index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(400), nullable=False)
    organization: Mapped[str] = mapped_column(String(200), index=True, nullable=False)
    summary: Mapped[str] = mapped_column(Text, default="", nullable=False)
    source_name: Mapped[str] = mapped_column(String(120), nullable=False)
    official_url: Mapped[Optional[str]] = mapped_column(String(700), nullable=True)
    advt_no: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)

    scope: Mapped[str] = mapped_column(String(20), index=True, default="all_india", nullable=False)
    sector: Mapped[str] = mapped_column(String(40), index=True, default="central_govt", nullable=False)
    role_category: Mapped[str] = mapped_column(String(40), index=True, default="general", nullable=False)
    qualification: Mapped[str] = mapped_column(String(40), index=True, default="any", nullable=False)
    district_slug: Mapped[Optional[str]] = mapped_column(String(60), index=True, nullable=True)

    vacancies: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    age_min: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    age_max: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    salary_info: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    apply_mode: Mapped[str] = mapped_column(String(20), index=True, default="online", nullable=False)
    status: Mapped[str] = mapped_column(String(30), index=True, default="open", nullable=False)
    start_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    last_date: Mapped[Optional[date]] = mapped_column(Date, index=True, nullable=True)
    exam_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)

    is_verified: Mapped[bool] = mapped_column(Boolean, index=True, default=False, nullable=False)
    is_featured: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_curated: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    published_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), index=True, nullable=False)
    fetched_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_utcnow, nullable=False)
