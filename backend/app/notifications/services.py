"""Notification subscription CRUD, reminder scheduling, deduplication, and Web Push dispatch."""

from __future__ import annotations

import asyncio
import json
from datetime import date, datetime, timedelta
from typing import List, Optional

from pywebpush import WebPushException, webpush
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.calendar.engine.astronomy import IST
from app.calendar.engine.odia_panjika import (
    compute_daily_panjika,
    compute_tithi_window_for_date,
)
from app.calendar.services.calendar_service import _to_tithi_window_schema
from app.config import get_settings
from app.database.models import NotificationLogORM, PushSubscriptionORM
from app.festivals.services import get_upcoming_observances
from app.notifications.schemas import (
    NotificationPreferences,
    PushPreferencesUpdateRequest,
    PushSubscribeRequest,
    ReminderPayload,
)
from app.notifications.templates import (
    festival_countdown_message,
    festival_day_greeting,
    tomorrow_festival_message,
    tomorrow_lunar_message,
    tomorrow_tithi_message,
)


async def upsert_push_subscription(
    db: AsyncSession, payload: PushSubscribeRequest
) -> PushSubscriptionORM:
    """Create or update an anonymous push subscription keyed by endpoint."""
    stmt = select(PushSubscriptionORM).where(PushSubscriptionORM.endpoint == payload.endpoint)
    existing = (await db.execute(stmt)).scalar_one_or_none()
    prefs_dict = payload.preferences.model_dump()

    if existing:
        existing.p256dh = payload.keys.p256dh
        existing.auth = payload.keys.auth
        existing.district_slug = payload.district_slug
        existing.language = payload.language
        existing.preferences = prefs_dict
        existing.is_active = True
        await db.commit()
        await db.refresh(existing)
        return existing

    sub = PushSubscriptionORM(
        endpoint=payload.endpoint,
        p256dh=payload.keys.p256dh,
        auth=payload.keys.auth,
        district_slug=payload.district_slug,
        language=payload.language,
        preferences=prefs_dict,
        is_active=True,
    )
    db.add(sub)
    await db.commit()
    await db.refresh(sub)
    return sub


async def update_push_preferences(
    db: AsyncSession, payload: PushPreferencesUpdateRequest
) -> Optional[PushSubscriptionORM]:
    """Update notification preferences, locality, or language for a subscription."""
    stmt = select(PushSubscriptionORM).where(PushSubscriptionORM.endpoint == payload.endpoint)
    sub = (await db.execute(stmt)).scalar_one_or_none()
    if not sub:
        return None
    if payload.district_slug is not None:
        sub.district_slug = payload.district_slug
    if payload.language is not None:
        sub.language = payload.language
    if payload.preferences is not None:
        sub.preferences = payload.preferences.model_dump()
    await db.commit()
    await db.refresh(sub)
    return sub


async def deactivate_subscription(db: AsyncSession, endpoint: str) -> bool:
    """Mark a push subscription inactive."""
    stmt = select(PushSubscriptionORM).where(PushSubscriptionORM.endpoint == endpoint)
    sub = (await db.execute(stmt)).scalar_one_or_none()
    if not sub:
        return False
    sub.is_active = False
    await db.commit()
    return True


async def generate_reminders_for_window(
    db: AsyncSession,
    from_date: Optional[date] = None,
    days: int = 7,
    prefs: Optional[NotificationPreferences] = None,
) -> List[ReminderPayload]:
    """Generate rule-based bilingual notification reminders for upcoming dates."""
    start = from_date or datetime.now(IST).date()
    active_prefs = prefs or NotificationPreferences()
    upcoming = await get_upcoming_observances(
        db, from_date=start, days_ahead=days + 4, include_lunar=True
    )

    reminders: List[ReminderPayload] = []
    seen_keys: set[tuple[str, date]] = set()

    for obs in upcoming:
        delta = (obs.event_date - start).days
        if obs.category == "lunar_observance":
            if obs.slug == "purnima" and not active_prefs.purnima:
                continue
            if obs.slug == "amavasya" and not active_prefs.amavasya:
                continue
            if obs.slug == "ekadashi" and not (active_prefs.ekadashi or active_prefs.fasting):
                continue
            if obs.slug in ("pradosha", "chaturthi", "masika-shivaratri") and not active_prefs.fasting:
                continue

            sched_date = obs.event_date - timedelta(days=1)
            if start <= sched_date <= start + timedelta(days=days):
                key = (f"lunar:{obs.slug}", obs.event_date)
                if key not in seen_keys:
                    seen_keys.add(key)
                    title, body = tomorrow_lunar_message(
                        obs.slug, obs.name.en, obs.name.od, obs.tithi_window
                    )
                    reminders.append(
                        ReminderPayload(
                            event_key=f"lunar:{obs.slug}",
                            category=obs.slug if obs.slug in ("purnima", "amavasya", "ekadashi") else "fasting",
                            target_date=obs.event_date,
                            scheduled_for_date=sched_date,
                            title=title,
                            body=body,
                            url=f"/festivals/{obs.slug}",
                            tithi_window=obs.tithi_window,
                        )
                    )
        else:
            if obs.category == "regional_temple" and not active_prefs.regional_events:
                continue

            if active_prefs.festival_greetings and start <= obs.event_date <= start + timedelta(days=days):
                key = (f"greeting:{obs.slug}", obs.event_date)
                if key not in seen_keys:
                    seen_keys.add(key)
                    title, body = festival_day_greeting(
                        obs.name.en, obs.name.od, obs.tithi_window
                    )
                    reminders.append(
                        ReminderPayload(
                            event_key=f"greeting:{obs.slug}",
                            category="festival_greetings",
                            target_date=obs.event_date,
                            scheduled_for_date=obs.event_date,
                            title=title,
                            body=body,
                            url=f"/festivals/{obs.slug}",
                            tithi_window=obs.tithi_window,
                        )
                    )

            eve_date = obs.event_date - timedelta(days=1)
            if active_prefs.tomorrow_festivals and start <= eve_date <= start + timedelta(days=days):
                key = (f"eve:{obs.slug}", obs.event_date)
                if key not in seen_keys:
                    seen_keys.add(key)
                    title, body = tomorrow_festival_message(
                        obs.name.en, obs.name.od, obs.tithi_window
                    )
                    reminders.append(
                        ReminderPayload(
                            event_key=f"eve:{obs.slug}",
                            category="tomorrow_festivals",
                            target_date=obs.event_date,
                            scheduled_for_date=eve_date,
                            title=title,
                            body=body,
                            url=f"/festivals/{obs.slug}",
                            tithi_window=obs.tithi_window,
                        )
                    )

            countdown_date = obs.event_date - timedelta(days=3)
            if (
                obs.is_major
                and active_prefs.countdowns
                and start <= countdown_date <= start + timedelta(days=days)
                and delta >= 0
            ):
                key = (f"countdown3:{obs.slug}", obs.event_date)
                if key not in seen_keys:
                    seen_keys.add(key)
                    title, body = festival_countdown_message(obs.name.en, obs.name.od, 3)
                    reminders.append(
                        ReminderPayload(
                            event_key=f"countdown3:{obs.slug}",
                            category="countdowns",
                            target_date=obs.event_date,
                            scheduled_for_date=countdown_date,
                            title=title,
                            body=body,
                            url=f"/festivals/{obs.slug}",
                            tithi_window=obs.tithi_window,
                        )
                    )

    if active_prefs.tomorrow_tithi:
        for offset in range(0, min(days + 1, 7)):
            sched_d = start + timedelta(days=offset)
            target_d = sched_d + timedelta(days=1)
            p = compute_daily_panjika(target_d, include_moon_and_transitions=False)
            tw = _to_tithi_window_schema(
                compute_tithi_window_for_date(target_d, expected_tithi_hint=p.tithi_en)
            )
            title, body = tomorrow_tithi_message(
                p.paksha_en, p.paksha_od, p.tithi_en, p.tithi_od, tw
            )
            reminders.append(
                ReminderPayload(
                    event_key=f"tithi:{target_d.isoformat()}",
                    category="tomorrow_tithi",
                    target_date=target_d,
                    scheduled_for_date=sched_d,
                    title=title,
                    body=body,
                    url=f"/calendar/day/{target_d.isoformat()}",
                    tithi_window=tw,
                )
            )

    reminders.sort(key=lambda r: (r.scheduled_for_date, r.event_key))
    return reminders


async def dispatch_due_push_notifications(db: AsyncSession) -> int:
    """Send Web Push reminders scheduled for today IST with duplicate prevention."""
    settings = get_settings()
    if not settings.vapid_private_key or not settings.vapid_public_key:
        return 0

    today_ist = datetime.now(IST).date()
    subs = (
        await db.execute(select(PushSubscriptionORM).where(PushSubscriptionORM.is_active.is_(True)))
    ).scalars().all()
    if not subs:
        return 0

    sent_count = 0
    for sub in subs:
        prefs = NotificationPreferences(**(sub.preferences or {}))
        due = await generate_reminders_for_window(db, from_date=today_ist, days=0, prefs=prefs)
        due_today = [r for r in due if r.scheduled_for_date == today_ist]

        for reminder in due_today:
            dup_stmt = select(NotificationLogORM.id).where(
                NotificationLogORM.subscription_id == sub.id,
                NotificationLogORM.event_key == reminder.event_key,
                NotificationLogORM.target_date == reminder.target_date,
            )
            if (await db.execute(dup_stmt)).scalar_one_or_none() is not None:
                continue

            lang = sub.language if sub.language in ("od", "en") else "od"
            payload_json = json.dumps(
                {
                    "title": reminder.title.od if lang == "od" else reminder.title.en,
                    "body": reminder.body.od if lang == "od" else reminder.body.en,
                    "url": reminder.url,
                    "tag": f"{reminder.event_key}:{reminder.target_date.isoformat()}",
                }
            )

            status = "sent"
            try:
                await asyncio.to_thread(
                    webpush,
                    subscription_info={
                        "endpoint": sub.endpoint,
                        "keys": {"p256dh": sub.p256dh, "auth": sub.auth},
                    },
                    data=payload_json,
                    vapid_private_key=settings.vapid_private_key,
                    vapid_claims={"sub": settings.vapid_subject},
                )
                sent_count += 1
            except WebPushException as exc:
                status = "failed"
                if exc.response is not None and exc.response.status_code in (404, 410):
                    sub.is_active = False

            db.add(
                NotificationLogORM(
                    subscription_id=sub.id,
                    event_key=reminder.event_key,
                    target_date=reminder.target_date,
                    status=status,
                )
            )
    await db.commit()
    return sent_count
