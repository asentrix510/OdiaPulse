"""Notifications API routes (Web Push subscription + local reminder previews)."""

from __future__ import annotations

from datetime import date, datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.calendar.engine.astronomy import IST
from app.config import get_settings
from app.database.session import get_db
from app.notifications.schemas import (
    NotificationPreferences,
    PushPreferencesUpdateRequest,
    PushSubscribeRequest,
    UnsubscribeRequest,
    UpcomingRemindersResponse,
)
from app.notifications.services import (
    deactivate_subscription,
    generate_reminders_for_window,
    update_push_preferences,
    upsert_push_subscription,
)

router = APIRouter(prefix="/notifications", tags=["Smart Festival & Tithi Notifications"])


@router.get("/vapid-public-key")
async def get_vapid_public_key() -> dict:
    """Return configured VAPID public key for browser PushManager registration."""
    settings = get_settings()
    return {
        "configured": bool(settings.vapid_public_key),
        "public_key": settings.vapid_public_key or None,
    }


@router.post("/subscribe")
async def subscribe_push(
    payload: PushSubscribeRequest,
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Register or update an anonymous browser Web Push subscription."""
    sub = await upsert_push_subscription(db, payload)
    return {
        "status": "subscribed",
        "subscription_id": sub.id,
        "district_slug": sub.district_slug,
        "language": sub.language,
        "preferences": sub.preferences,
    }


@router.patch("/preferences")
async def patch_preferences(
    payload: PushPreferencesUpdateRequest,
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Update notification category toggles or locality for a subscribed device."""
    sub = await update_push_preferences(db, payload)
    if not sub:
        raise HTTPException(status_code=404, detail="Push subscription not found")
    return {
        "status": "updated",
        "district_slug": sub.district_slug,
        "language": sub.language,
        "preferences": sub.preferences,
    }


@router.post("/unsubscribe")
async def unsubscribe_push(
    payload: UnsubscribeRequest,
    db: AsyncSession = Depends(get_db),
) -> dict:
    """Deactivate a browser push subscription."""
    removed = await deactivate_subscription(db, payload.endpoint)
    return {"status": "unsubscribed" if removed else "not_found"}


@router.get("/upcoming-reminders", response_model=UpcomingRemindersResponse)
async def get_upcoming_reminders(
    from_date: Optional[date] = Query(default=None),
    days: int = Query(default=7, ge=1, le=30),
    tomorrow_festivals: bool = Query(default=True),
    tomorrow_tithi: bool = Query(default=False),
    purnima: bool = Query(default=True),
    amavasya: bool = Query(default=True),
    ekadashi: bool = Query(default=True),
    fasting: bool = Query(default=True),
    countdowns: bool = Query(default=True),
    festival_greetings: bool = Query(default=True),
    regional_events: bool = Query(default=True),
    db: AsyncSession = Depends(get_db),
) -> UpcomingRemindersResponse:
    """Generate upcoming bilingual reminders for Service Worker local scheduling or UI preview."""
    start = from_date or datetime.now(IST).date()
    prefs = NotificationPreferences(
        tomorrow_festivals=tomorrow_festivals,
        tomorrow_tithi=tomorrow_tithi,
        purnima=purnima,
        amavasya=amavasya,
        ekadashi=ekadashi,
        fasting=fasting,
        countdowns=countdowns,
        festival_greetings=festival_greetings,
        regional_events=regional_events,
    )
    reminders = await generate_reminders_for_window(
        db, from_date=start, days=days, prefs=prefs
    )
    return UpcomingRemindersResponse(from_date=start, days=days, reminders=reminders)
