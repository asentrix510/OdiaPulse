"""OdiaPulse FastAPI Application Entrypoint (Phase B2: DB Lifespan & Locations)."""

from __future__ import annotations

import asyncio
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.briefing.routes import router as briefing_router
from app.calendar.routes.calendar_routes import router as calendar_router
from app.common import HealthResponse
from app.config import get_settings
from app.database.session import AsyncSessionLocal, engine, init_db
from app.festivals.routes import router as festivals_router
from app.festivals.services import seed_festivals
from app.location.routes import router as location_router
from app.news.routes import router as news_router
from app.news.services import refresh_news_feeds, seed_fallback_news_if_empty
from app.notifications.routes import router as notifications_router
from app.scheduler import start_scheduler, stop_scheduler
from app.utilities.routes import router as utilities_router
from app.weather.routes import router as weather_router

settings = get_settings()


async def _initial_news_warm() -> None:
    try:
        async with AsyncSessionLocal() as db:
            await refresh_news_feeds(db)
    except Exception:
        pass


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize DB tables, seed curated Odia festivals, and start background jobs."""
    await init_db()
    async with AsyncSessionLocal() as db:
        await seed_festivals(db)
        await seed_fallback_news_if_empty(db)

    bg_task = None
    if settings.enable_scheduler:
        start_scheduler()
        bg_task = asyncio.create_task(_initial_news_warm())

    yield

    if bg_task and not bg_task.done():
        bg_task.cancel()
    stop_scheduler()
    await engine.dispose()


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Bilingual (Odia & English) backend for OdiaPulse.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(location_router, prefix=settings.api_prefix)
app.include_router(calendar_router, prefix=settings.api_prefix)
app.include_router(festivals_router, prefix=settings.api_prefix)
app.include_router(briefing_router, prefix=settings.api_prefix)
app.include_router(weather_router, prefix=settings.api_prefix)
app.include_router(news_router, prefix=settings.api_prefix)
app.include_router(notifications_router, prefix=settings.api_prefix)
app.include_router(utilities_router, prefix=settings.api_prefix)


@app.get("/", tags=["Root"])
async def root() -> dict:
    """Service metadata and quick links."""
    return {
        "name": settings.app_name,
        "version": settings.app_version,
        "docs": "/docs",
        "health": f"{settings.api_prefix}/health",
    }


@app.get(f"{settings.api_prefix}/health", response_model=HealthResponse, tags=["Health"])
async def health_check() -> HealthResponse:
    """Application and database health check."""
    db_status = "ok"
    try:
        async with AsyncSessionLocal() as db:
            await db.execute(text("SELECT 1"))
    except Exception:
        db_status = "error"
    return HealthResponse(
        status="ok" if db_status == "ok" else "degraded",
        app=settings.app_name,
        version=settings.app_version,
        environment=settings.environment,
        database=db_status,
    )
