"""Tests for Smart Festival & Tithi Notification endpoints."""

from httpx import AsyncClient


async def test_vapid_public_key_endpoint(client: AsyncClient) -> None:
    resp = await client.get("/api/v1/notifications/vapid-public-key")
    assert resp.status_code == 200
    assert "configured" in resp.json()


async def test_subscribe_update_unsubscribe_flow(client: AsyncClient) -> None:
    endpoint = "https://fcm.googleapis.com/fcm/send/odiapulse-device-01"
    sub = await client.post(
        "/api/v1/notifications/subscribe",
        json={
            "endpoint": endpoint,
            "keys": {"p256dh": "BTestKey1234567890", "auth": "AuthSecret12"},
            "district_slug": "cuttack",
            "language": "od",
            "preferences": {"purnima": True, "ekadashi": True, "tomorrow_tithi": False},
        },
    )
    assert sub.status_code == 200
    assert sub.json()["status"] == "subscribed"

    patch_resp = await client.patch(
        "/api/v1/notifications/preferences",
        json={
            "endpoint": endpoint,
            "language": "en",
            "preferences": {"purnima": True, "tomorrow_tithi": True},
        },
    )
    assert patch_resp.status_code == 200
    assert patch_resp.json()["language"] == "en"

    unsub = await client.post("/api/v1/notifications/unsubscribe", json={"endpoint": endpoint})
    assert unsub.status_code == 200
    assert unsub.json()["status"] == "unsubscribed"


async def test_upcoming_reminders_and_tithi_window(client: AsyncClient) -> None:
    resp = await client.get(
        "/api/v1/notifications/upcoming-reminders",
        params={"from_date": "2027-08-15", "days": 3, "tomorrow_tithi": "true"},
    )
    assert resp.status_code == 200
    reminders = resp.json()["reminders"]
    assert len(reminders) >= 4
    purnima_rem = next(r for r in reminders if r["category"] == "purnima")
    assert purnima_rem["title"]["od"] == "ଆସନ୍ତାକାଲି ପୂର୍ଣ୍ଣିମା!"
    assert purnima_rem["tithi_window"] is not None
    assert "IST" in purnima_rem["body"]["en"]
