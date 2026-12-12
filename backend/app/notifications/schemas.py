"""Pydantic schemas for Smart Festival & Tithi Web Push Notifications."""

from __future__ import annotations

from datetime import date
from typing import List, Optional

from pydantic import BaseModel, Field

from app.calendar.models.schemas import TithiWindow
from app.common import BilingualText


class NotificationPreferences(BaseModel):
    """User-controlled notification category toggles (PRD Section 4.3)."""

    tomorrow_festivals: bool = True
    tomorrow_tithi: bool = False
    purnima: bool = True
    amavasya: bool = True
    ekadashi: bool = True
    fasting: bool = True
    countdowns: bool = True
    festival_greetings: bool = True
    regional_events: bool = True


class PushSubscriptionKeys(BaseModel):
    """Browser PushSubscription cryptographic keys."""

    p256dh: str = Field(..., min_length=10)
    auth: str = Field(..., min_length=6)


class PushSubscribeRequest(BaseModel):
    """Anonymous browser Web Push registration (no login required)."""

    endpoint: str = Field(..., min_length=10, max_length=1000)
    keys: PushSubscriptionKeys
    district_slug: str = "khordha"
    language: str = "od"
    preferences: NotificationPreferences = Field(default_factory=NotificationPreferences)


class PushPreferencesUpdateRequest(BaseModel):
    """Update locality, language, or reminder toggles for a subscribed browser."""

    endpoint: str = Field(..., min_length=10, max_length=1000)
    district_slug: Optional[str] = None
    language: Optional[str] = None
    preferences: Optional[NotificationPreferences] = None


class UnsubscribeRequest(BaseModel):
    """Deactivate a push subscription."""

    endpoint: str = Field(..., min_length=10, max_length=1000)


class ReminderPayload(BaseModel):
    """Notification payload for Web Push or local Service Worker scheduling."""

    event_key: str
    category: str
    target_date: date
    scheduled_for_date: date
    title: BilingualText
    body: BilingualText
    url: str
    tithi_window: Optional[TithiWindow] = None


class UpcomingRemindersResponse(BaseModel):
    """List of upcoming scheduled reminders for preview or local scheduling."""

    from_date: date
    days: int
    reminders: List[ReminderPayload]
