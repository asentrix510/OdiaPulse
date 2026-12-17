"""Initial OdiaPulse schema (festivals, occurrences, news, push subscriptions, notification logs).

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-17
"""

from __future__ import annotations

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0001_initial_schema"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "festivals",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("slug", sa.String(length=100), nullable=False),
        sa.Column("name_en", sa.String(length=200), nullable=False),
        sa.Column("name_od", sa.String(length=200), nullable=False),
        sa.Column("category", sa.String(length=50), nullable=False),
        sa.Column("duration_days", sa.Integer(), nullable=False),
        sa.Column("is_major", sa.Boolean(), nullable=False),
        sa.Column("is_government_holiday", sa.Boolean(), nullable=False),
        sa.Column("short_summary_en", sa.Text(), nullable=False),
        sa.Column("short_summary_od", sa.Text(), nullable=False),
        sa.Column("significance_en", sa.Text(), nullable=False),
        sa.Column("significance_od", sa.Text(), nullable=False),
        sa.Column("history_en", sa.Text(), nullable=False),
        sa.Column("history_od", sa.Text(), nullable=False),
        sa.Column("customs_en", sa.JSON(), nullable=False),
        sa.Column("customs_od", sa.JSON(), nullable=False),
        sa.Column("rituals_en", sa.JSON(), nullable=False),
        sa.Column("rituals_od", sa.JSON(), nullable=False),
        sa.Column("traditional_food_en", sa.JSON(), nullable=False),
        sa.Column("traditional_food_od", sa.JSON(), nullable=False),
        sa.Column("regional_variations_en", sa.Text(), nullable=False),
        sa.Column("regional_variations_od", sa.Text(), nullable=False),
        sa.Column("related_slugs", sa.JSON(), nullable=False),
        sa.Column("regions", sa.JSON(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("slug"),
    )
    op.create_index("ix_festivals_category", "festivals", ["category"], unique=False)
    op.create_index("ix_festivals_slug", "festivals", ["slug"], unique=True)

    op.create_table(
        "festival_occurrences",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("festival_slug", sa.String(length=100), nullable=False),
        sa.Column("event_date", sa.Date(), nullable=False),
        sa.Column("end_date", sa.Date(), nullable=True),
        sa.Column("year", sa.Integer(), nullable=False),
        sa.Column("odia_month", sa.String(length=80), nullable=False),
        sa.Column("tithi", sa.String(length=120), nullable=False),
        sa.Column("notes_en", sa.Text(), nullable=False),
        sa.Column("notes_od", sa.Text(), nullable=False),
        sa.Column("source", sa.String(length=100), nullable=False),
        sa.ForeignKeyConstraint(["festival_slug"], ["festivals.slug"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("festival_slug", "event_date", name="uq_festival_date"),
    )
    op.create_index("ix_festival_occurrences_event_date", "festival_occurrences", ["event_date"], unique=False)
    op.create_index("ix_festival_occurrences_festival_slug", "festival_occurrences", ["festival_slug"], unique=False)
    op.create_index("ix_festival_occurrences_year", "festival_occurrences", ["year"], unique=False)

    op.create_table(
        "news_articles",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("url", sa.String(length=700), nullable=False),
        sa.Column("title_hash", sa.String(length=64), nullable=False),
        sa.Column("title", sa.String(length=500), nullable=False),
        sa.Column("summary", sa.Text(), nullable=False),
        sa.Column("source_name", sa.String(length=120), nullable=False),
        sa.Column("category", sa.String(length=60), nullable=False),
        sa.Column("district_slug", sa.String(length=60), nullable=True),
        sa.Column("language", sa.String(length=10), nullable=False),
        sa.Column("image_url", sa.String(length=700), nullable=True),
        sa.Column("published_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("fetched_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("is_fallback", sa.Boolean(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("url"),
    )
    op.create_index("ix_news_articles_category", "news_articles", ["category"], unique=False)
    op.create_index("ix_news_articles_district_slug", "news_articles", ["district_slug"], unique=False)
    op.create_index("ix_news_articles_published_at", "news_articles", ["published_at"], unique=False)
    op.create_index("ix_news_articles_title_hash", "news_articles", ["title_hash"], unique=False)
    op.create_index("ix_news_articles_url", "news_articles", ["url"], unique=True)

    op.create_table(
        "push_subscriptions",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("endpoint", sa.String(length=1000), nullable=False),
        sa.Column("p256dh", sa.String(length=500), nullable=False),
        sa.Column("auth", sa.String(length=200), nullable=False),
        sa.Column("district_slug", sa.String(length=60), nullable=False),
        sa.Column("language", sa.String(length=10), nullable=False),
        sa.Column("preferences", sa.JSON(), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("endpoint"),
    )
    op.create_index("ix_push_subscriptions_endpoint", "push_subscriptions", ["endpoint"], unique=True)

    op.create_table(
        "notification_logs",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("subscription_id", sa.Integer(), nullable=False),
        sa.Column("event_key", sa.String(length=150), nullable=False),
        sa.Column("target_date", sa.Date(), nullable=False),
        sa.Column("status", sa.String(length=30), nullable=False),
        sa.Column("sent_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["subscription_id"], ["push_subscriptions.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("subscription_id", "event_key", "target_date", name="uq_notif_dedupe"),
    )


def downgrade() -> None:
    op.drop_table("notification_logs")
    op.drop_index("ix_push_subscriptions_endpoint", table_name="push_subscriptions")
    op.drop_table("push_subscriptions")
    op.drop_index("ix_news_articles_url", table_name="news_articles")
    op.drop_index("ix_news_articles_title_hash", table_name="news_articles")
    op.drop_index("ix_news_articles_published_at", table_name="news_articles")
    op.drop_index("ix_news_articles_district_slug", table_name="news_articles")
    op.drop_index("ix_news_articles_category", table_name="news_articles")
    op.drop_table("news_articles")
    op.drop_index("ix_festival_occurrences_year", table_name="festival_occurrences")
    op.drop_index("ix_festival_occurrences_festival_slug", table_name="festival_occurrences")
    op.drop_index("ix_festival_occurrences_event_date", table_name="festival_occurrences")
    op.drop_table("festival_occurrences")
    op.drop_index("ix_festivals_slug", table_name="festivals")
    op.drop_index("ix_festivals_category", table_name="festivals")
    op.drop_table("festivals")
