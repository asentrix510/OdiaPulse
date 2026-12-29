"""Background scheduled jobs with distributed DB lease locking for multi-worker safety."""

from __future__ import annotations

import logging
import os
import socket
import uuid
from datetime import datetime, timedelta, timezone

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from apscheduler.triggers.interval import IntervalTrigger
from sqlalchemy import delete
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import get_settings
from app.database.models import SchedulerLeaseORM
from app.database.session import AsyncSessionLocal
from app.jobs.services import refresh_job_feeds
from app.news.services import refresh_news_feeds
from app.notifications.services import dispatch_due_push_notifications

logger = logging.getLogger("odiapulse.scheduler")
scheduler = AsyncIOScheduler(timezone="Asia/Kolkata")
WORKER_OWNER_ID = f"{socket.gethostname()}:{os.getpid()}:{uuid.uuid4().hex[:8]}"


async def try_acquire_lease(
    db: AsyncSession,
    job_name: str,
    ttl_seconds: int = 300,
    owner_id: str = WORKER_OWNER_ID,
) -> bool:
    """Acquire an exclusive DB-backed lease so only one worker runs a scheduled job."""
    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(seconds=ttl_seconds)

    await db.execute(
        delete(SchedulerLeaseORM).where(
            SchedulerLeaseORM.job_name == job_name,
            SchedulerLeaseORM.expires_at <= now,
        )
    )
    await db.flush()

    db.add(
        SchedulerLeaseORM(
            job_name=job_name,
            owner_id=owner_id,
            expires_at=expires_at,
            updated_at=now,
        )
    )
    try:
        await db.commit()
        return True
    except IntegrityError:
        await db.rollback()
        return False


async def _job_refresh_news() -> None:
    try:
        async with AsyncSessionLocal() as db:
            if not await try_acquire_lease(db, "refresh_news_feeds", ttl_seconds=600):
                logger.debug("Skipping refresh_news_feeds; lease held by another worker")
                return
            inserted = await refresh_news_feeds(db)
            logger.info("Scheduled news refresh completed: %d new articles", inserted)
    except Exception as exc:
        logger.warning("Scheduled news refresh failed: %s", exc)


async def _job_refresh_jobs() -> None:
    try:
        async with AsyncSessionLocal() as db:
            if not await try_acquire_lease(db, "refresh_job_feeds", ttl_seconds=600):
                logger.debug("Skipping refresh_job_feeds; lease held by another worker")
                return
            inserted = await refresh_job_feeds(db)
            logger.info("Scheduled jobs refresh completed: %d new listings", inserted)
    except Exception as exc:
        logger.warning("Scheduled jobs refresh failed: %s", exc)


async def _job_dispatch_notifications() -> None:
    try:
        async with AsyncSessionLocal() as db:
            if not await try_acquire_lease(db, "dispatch_daily_notifications", ttl_seconds=1200):
                logger.debug("Skipping dispatch_daily_notifications; lease held by another worker")
                return
            sent = await dispatch_due_push_notifications(db)
            logger.info("Scheduled push dispatch completed: %d sent", sent)
    except Exception as exc:
        logger.warning("Scheduled push dispatch failed: %s", exc)


def start_scheduler(*, force: bool = False) -> None:
    """Register and start APScheduler jobs when enabled (or forced by worker)."""
    settings = get_settings()
    if not force and not settings.scheduler_active:
        return
    if scheduler.running:
        return

    scheduler.add_job(
        _job_refresh_news,
        trigger=IntervalTrigger(minutes=settings.news_refresh_minutes),
        id="refresh_news_feeds",
        replace_existing=True,
    )
    scheduler.add_job(
        _job_refresh_jobs,
        trigger=IntervalTrigger(minutes=settings.jobs_refresh_minutes),
        id="refresh_job_feeds",
        replace_existing=True,
    )
    scheduler.add_job(
        _job_dispatch_notifications,
        trigger=CronTrigger(
            hour=settings.notification_check_hour,
            minute=settings.notification_check_minute,
            timezone="Asia/Kolkata",
        ),
        id="dispatch_daily_notifications",
        replace_existing=True,
    )
    scheduler.start()
    logger.info("APScheduler started (owner=%s)", WORKER_OWNER_ID)


def stop_scheduler() -> None:
    """Gracefully shut down APScheduler on app exit."""
    if scheduler.running:
        scheduler.shutdown(wait=False)
