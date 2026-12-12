"""Background scheduled jobs for Odisha news RSS polling and festival/tithi Web Push."""

from __future__ import annotations

import logging

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from apscheduler.triggers.interval import IntervalTrigger

from app.config import get_settings
from app.database.session import AsyncSessionLocal
from app.news.services import refresh_news_feeds
from app.notifications.services import dispatch_due_push_notifications

logger = logging.getLogger("odiapulse.scheduler")
scheduler = AsyncIOScheduler(timezone="Asia/Kolkata")


async def _job_refresh_news() -> None:
    try:
        async with AsyncSessionLocal() as db:
            inserted = await refresh_news_feeds(db)
            logger.info("Scheduled news refresh completed: %d new articles", inserted)
    except Exception as exc:
        logger.warning("Scheduled news refresh failed: %s", exc)


async def _job_dispatch_notifications() -> None:
    try:
        async with AsyncSessionLocal() as db:
            sent = await dispatch_due_push_notifications(db)
            logger.info("Scheduled push dispatch completed: %d sent", sent)
    except Exception as exc:
        logger.warning("Scheduled push dispatch failed: %s", exc)


def start_scheduler() -> None:
    """Register and start APScheduler jobs when `enable_scheduler=True`."""
    settings = get_settings()
    if not settings.enable_scheduler or scheduler.running:
        return

    scheduler.add_job(
        _job_refresh_news,
        trigger=IntervalTrigger(minutes=settings.news_refresh_minutes),
        id="refresh_news_feeds",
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


def stop_scheduler() -> None:
    """Gracefully shut down APScheduler on app exit."""
    if scheduler.running:
        scheduler.shutdown(wait=False)
