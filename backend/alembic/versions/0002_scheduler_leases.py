"""Add scheduler_leases table for safe multi-worker scheduled jobs.

Revision ID: 0002_scheduler_leases
Revises: 0001_initial_schema
Create Date: 2026-12-17
"""

from __future__ import annotations

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0002_scheduler_leases"
down_revision: Union[str, Sequence[str], None] = "0001_initial_schema"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "scheduler_leases",
        sa.Column("job_name", sa.String(length=100), nullable=False),
        sa.Column("owner_id", sa.String(length=120), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("job_name"),
    )
    op.create_index("ix_scheduler_leases_expires_at", "scheduler_leases", ["expires_at"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_scheduler_leases_expires_at", table_name="scheduler_leases")
    op.drop_table("scheduler_leases")
