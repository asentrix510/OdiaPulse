"""Add job_listings table for verified Odisha & Central recruitment portal.

Revision ID: 0003_job_listings
Revises: 0002_scheduler_leases
Create Date: 2026-12-29
"""

from __future__ import annotations

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0003_job_listings"
down_revision: Union[str, Sequence[str], None] = "0002_scheduler_leases"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "job_listings",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("url", sa.String(length=700), nullable=False),
        sa.Column("title_hash", sa.String(length=64), nullable=False),
        sa.Column("title", sa.String(length=400), nullable=False),
        sa.Column("organization", sa.String(length=200), nullable=False),
        sa.Column("summary", sa.Text(), nullable=False, server_default=""),
        sa.Column("source_name", sa.String(length=120), nullable=False),
        sa.Column("official_url", sa.String(length=700), nullable=True),
        sa.Column("advt_no", sa.String(length=120), nullable=True),
        sa.Column("scope", sa.String(length=20), nullable=False, server_default="all_india"),
        sa.Column("sector", sa.String(length=40), nullable=False, server_default="central_govt"),
        sa.Column("role_category", sa.String(length=40), nullable=False, server_default="general"),
        sa.Column("qualification", sa.String(length=40), nullable=False, server_default="any"),
        sa.Column("district_slug", sa.String(length=60), nullable=True),
        sa.Column("vacancies", sa.Integer(), nullable=True),
        sa.Column("age_min", sa.Integer(), nullable=True),
        sa.Column("age_max", sa.Integer(), nullable=True),
        sa.Column("salary_info", sa.String(length=160), nullable=True),
        sa.Column("apply_mode", sa.String(length=20), nullable=False, server_default="online"),
        sa.Column("status", sa.String(length=30), nullable=False, server_default="open"),
        sa.Column("start_date", sa.Date(), nullable=True),
        sa.Column("last_date", sa.Date(), nullable=True),
        sa.Column("exam_date", sa.Date(), nullable=True),
        sa.Column("is_verified", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("is_featured", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("is_curated", sa.Boolean(), nullable=False, server_default=sa.text("false")),
        sa.Column("published_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("fetched_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("url"),
        sa.UniqueConstraint("title_hash"),
    )
    for col in (
        "organization",
        "scope",
        "sector",
        "role_category",
        "qualification",
        "district_slug",
        "apply_mode",
        "status",
        "last_date",
        "is_verified",
        "published_at",
    ):
        op.create_index(f"ix_job_listings_{col}", "job_listings", [col], unique=False)
    op.create_index("ix_job_listings_url", "job_listings", ["url"], unique=True)
    op.create_index("ix_job_listings_title_hash", "job_listings", ["title_hash"], unique=True)


def downgrade() -> None:
    for col in (
        "title_hash",
        "url",
        "published_at",
        "is_verified",
        "last_date",
        "status",
        "apply_mode",
        "district_slug",
        "qualification",
        "role_category",
        "sector",
        "scope",
        "organization",
    ):
        op.drop_index(f"ix_job_listings_{col}", table_name="job_listings")
    op.drop_table("job_listings")
