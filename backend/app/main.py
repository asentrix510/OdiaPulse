"""OdiaPulse FastAPI Application Entrypoint (Phase B2: DB Lifespan & Locations)."""

from __future__ import annotations

import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.briefing.routes import router as briefing_router
from app.briefing.services import build_daily_briefing
from app.cache import cache
from app.calendar.routes.calendar_routes import router as calendar_router
from app.common import HealthResponse
from app.config import get_settings
from app.database.session import AsyncSessionLocal, engine, init_db
from app.festivals.routes import router as festivals_router
from app.festivals.services import list_festivals, seed_festivals
from app.http_client import close_http_client, init_http_client
from app.jobs.routes import router as jobs_router
from app.jobs.services import refresh_job_feeds, seed_verified_jobs
from app.location.routes import router as location_router
from app.logging_config import configure_logging, request_id_ctx
from app.media.routes import router as media_router
from app.middleware import (
    RateLimitMiddleware,
    RequestContextMiddleware,
    SecurityHeadersMiddleware,
)
from app.news.routes import router as news_router
from app.news.services import refresh_news_feeds, seed_fallback_news_if_empty
from app.notifications.routes import router as notifications_router
from app.scheduler import scheduler, start_scheduler, stop_scheduler
from app.utilities.routes import router as utilities_router
from app.weather.routes import router as weather_router

settings = get_settings()
configure_logging(settings)
logger = logging.getLogger("odiapulse.app")


async def _initial_news_warm() -> None:
    """Warm default district weather, festivals, briefing, news, and jobs caches sequentially."""
    try:
        async with AsyncSessionLocal() as db:
            await list_festivals(db)
            await build_daily_briefing(db, district_slug=settings.default_district_slug)
            await refresh_news_feeds(db)
            await refresh_job_feeds(db)
    except Exception:
        pass


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize DB tables, Redis, HTTP pool, seed data, and scheduler."""
    await init_db()
    await cache.init_redis(settings.redis_url)
    await init_http_client()

    async with AsyncSessionLocal() as db:
        await seed_festivals(db)
        await seed_fallback_news_if_empty(db)
        await seed_verified_jobs(db)

    bg_task = None
    if settings.scheduler_active:
        start_scheduler()
        bg_task = asyncio.create_task(_initial_news_warm())

    yield

    if bg_task and not bg_task.done():
        bg_task.cancel()
        try:
            await bg_task
        except asyncio.CancelledError:
            pass
    stop_scheduler()
    await close_http_client()
    await cache.close()
    await engine.dispose()


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="Bilingual (Odia & English) backend for OdiaPulse.",
    lifespan=lifespan,
    docs_url="/docs" if settings.should_expose_docs else None,
    redoc_url="/redoc" if settings.should_expose_docs else None,
    openapi_url="/openapi.json" if settings.should_expose_docs else None,
)

app.add_middleware(GZipMiddleware, minimum_size=500)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "X-Admin-Key", "X-Request-ID"],
)
app.add_middleware(RateLimitMiddleware)
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(RequestContextMiddleware)


@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(_request: Request, exc: StarletteHTTPException) -> JSONResponse:
    """Return consistent JSON envelope for HTTP exceptions."""
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": "http_error",
            "detail": exc.detail,
            "request_id": request_id_ctx.get("-"),
        },
        headers=getattr(exc, "headers", None) or None,
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(_request: Request, exc: RequestValidationError) -> JSONResponse:
    """Return structured validation errors cleanly."""
    return JSONResponse(
        status_code=422,
        content={
            "error": "validation_error",
            "detail": exc.errors(),
            "request_id": request_id_ctx.get("-"),
        },
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request: Request, exc: Exception) -> JSONResponse:
    """Mask internal exception details cleanly when debug is disabled."""
    logger.exception("Unhandled exception: %s", exc)
    detail = str(exc) if settings.debug else "Internal server error"
    return JSONResponse(
        status_code=500,
        content={
            "error": "internal_server_error",
            "detail": detail,
            "request_id": request_id_ctx.get("-"),
        },
    )

app.include_router(location_router, prefix=settings.api_prefix)
app.include_router(calendar_router, prefix=settings.api_prefix)
app.include_router(festivals_router, prefix=settings.api_prefix)
app.include_router(briefing_router, prefix=settings.api_prefix)
app.include_router(weather_router, prefix=settings.api_prefix)
app.include_router(news_router, prefix=settings.api_prefix)
app.include_router(notifications_router, prefix=settings.api_prefix)
app.include_router(utilities_router, prefix=settings.api_prefix)
app.include_router(jobs_router, prefix=settings.api_prefix)
app.include_router(media_router, prefix=settings.api_prefix)


@app.get("/", tags=["Root"])
async def root() -> dict:
    """Service metadata and quick links."""
    payload = {
        "name": settings.app_name,
        "version": settings.app_version,
        "health": f"{settings.api_prefix}/health",
    }
    if settings.should_expose_docs:
        payload["docs"] = "/docs"
    return payload


@app.get(f"{settings.api_prefix}/health", response_model=HealthResponse, tags=["Health"])
async def health_check() -> HealthResponse:
    """Application, database, and cache health check."""
    db_status = "ok"
    try:
        async with AsyncSessionLocal() as db:
            await db.execute(text("SELECT 1"))
    except Exception:
        db_status = "error"

    cache_status = await cache.ping()
    sched_status = "running" if scheduler.running else "disabled"
    overall = "ok" if db_status == "ok" and cache_status != "redis_degraded" else "degraded"

    return HealthResponse(
        status=overall,
        app=settings.app_name,
        version=settings.app_version,
        environment=settings.environment,
        database=db_status,
        cache=cache_status,
        scheduler=sched_status,
    )


@app.get(f"{settings.api_prefix}/health/live", tags=["Health"])
async def liveness_probe() -> dict:
    """Fast process liveness probe (zero DB overhead)."""
    return {"status": "alive"}


@app.get(f"{settings.api_prefix}/health/ready", tags=["Health"])
async def readiness_probe() -> JSONResponse:
    """Readiness probe verifying database and cache connectivity before serving traffic."""
    db_ok = True
    try:
        async with AsyncSessionLocal() as db:
            await db.execute(text("SELECT 1"))
    except Exception:
        db_ok = False

    cache_status = await cache.ping()
    ready = db_ok and cache_status != "redis_degraded"

    return JSONResponse(
        status_code=200 if ready else 503,
        content={
            "status": "ready" if ready else "not_ready",
            "database": "ok" if db_ok else "error",
            "cache": cache_status,
        },
    )
