"""Standalone background worker process for multi-worker production deployments.

Run alongside API pods configured with `SCHEDULER_MODE=disabled`:
    python -m app.worker
"""

from __future__ import annotations

import asyncio
import logging
import signal

from app.cache import cache
from app.config import get_settings
from app.database.session import AsyncSessionLocal, engine, init_db
from app.festivals.services import seed_festivals
from app.http_client import close_http_client, init_http_client
from app.logging_config import configure_logging
from app.news.services import refresh_news_feeds, seed_fallback_news_if_empty
from app.scheduler import start_scheduler, stop_scheduler

logger = logging.getLogger("odiapulse.worker")


async def run_worker() -> None:
    """Initialize DB/Redis/HTTP pool, start scheduler, and handle shutdown cleanly."""
    settings = get_settings()
    configure_logging(settings)

    await init_db()
    await cache.init_redis(settings.redis_url)
    await init_http_client()

    async with AsyncSessionLocal() as db:
        await seed_festivals(db)
        await seed_fallback_news_if_empty(db)
        try:
            await refresh_news_feeds(db)
        except Exception as exc:
            logger.warning("Initial worker news warm failed: %s", exc)

    stop_event = asyncio.Event()
    loop = asyncio.get_running_loop()
    for sig in (signal.SIGINT, signal.SIGTERM):
        try:
            loop.add_signal_handler(sig, stop_event.set)
        except NotImplementedError:
            pass

    start_scheduler(force=True)
    logger.info("OdiaPulse worker running (env=%s)", settings.environment)

    try:
        await stop_event.wait()
    except (KeyboardInterrupt, asyncio.CancelledError):
        pass
    finally:
        stop_scheduler()
        await close_http_client()
        await cache.close()
        await engine.dispose()
        logger.info("OdiaPulse worker stopped cleanly")


if __name__ == "__main__":
    asyncio.run(run_worker())
