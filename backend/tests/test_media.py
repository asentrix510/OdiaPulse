"""Tests for multi-source real media endpoints, quality scoring, and 30-district dataset."""

from unittest.mock import AsyncMock, patch

from httpx import AsyncClient

from app.media.places_data import CULTURAL_HIGHLIGHT_WIKI_TITLES, DISTRICT_PLACES
from app.media.services import _photo_quality_score


def test_all_30_districts_have_10_real_places() -> None:
    assert len(DISTRICT_PLACES) == 30
    for slug, places in DISTRICT_PLACES.items():
        assert len(places) == 10, f"Expected 10 places for {slug}, got {len(places)}"
    assert CULTURAL_HIGHLIGHT_WIKI_TITLES["Raghurajpur Pattachitra"] == "Pattachitra"


def test_photo_quality_score_rejects_bad_images() -> None:
    assert _photo_quality_score("https://x.com/map.svg", 1000, 800, "Odisha map") == -1
    assert _photo_quality_score("https://x.com/tiny.jpg", 200, 150, "Temple") == -1
    assert _photo_quality_score("https://x.com/tall.jpg", 400, 1200, "Tower") == -1
    assert _photo_quality_score("https://x.com/good.jpg", 1200, 800, "Konark Temple") >= 70


async def test_media_places_openverse_fallback_and_culture_endpoints(client: AsyncClient) -> None:
    fake_wiki = {
        "Lingaraja Temple": (
            (
                "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Lingaraj.jpg/1000px-Lingaraj.jpg",
                "https://en.wikipedia.org/wiki/Lingaraja_Temple",
                "Wikimedia Commons",
            ),
            85,
        ),
        "Pattachitra": (
            (
                "https://upload.wikimedia.org/wikipedia/commons/7/7d/Odisha_Pattachitara.jpg",
                "https://en.wikipedia.org/wiki/Pattachitra",
                "Wikimedia Commons",
            ),
            80,
        ),
    }
    fake_openverse = (
        (
            "https://live.staticflickr.com/65535/demo_b.jpg",
            "https://flickr.com/photos/demo",
            "Flickr (CC)",
        ),
        75,
    )

    with (
        patch(
            "app.media.services._batch_fetch_wikipedia_thumbnails",
            new=AsyncMock(return_value=fake_wiki),
        ),
        patch(
            "app.media.services._search_openverse",
            new=AsyncMock(return_value=fake_openverse),
        ),
        patch(
            "app.media.services._commons_fallback_search",
            new=AsyncMock(return_value=None),
        ),
    ):
        places_resp = await client.get("/api/v1/media/places", params={"district": "khordha"})
        assert places_resp.status_code == 200
        payload = places_resp.json()
        assert payload["district_slug"] == "khordha"
        assert payload["total"] == 10
        assert payload["places"][0]["attribution"] == "Wikimedia Commons"
        assert payload["places"][1]["attribution"] == "Flickr (CC)"
        assert payload["places"][1]["image_url"].startswith("https://live.staticflickr.com/")

        culture_resp = await client.get(
            "/api/v1/media/culture", params={"title": "Raghurajpur Pattachitra"}
        )
        assert culture_resp.status_code == 200
        c_data = culture_resp.json()
        assert c_data["image_url"] == "https://upload.wikimedia.org/wikipedia/commons/7/7d/Odisha_Pattachitara.jpg"
        assert c_data["attribution"] == "Wikimedia Commons"


async def test_media_proxy_blocks_disallowed_hosts(client: AsyncClient) -> None:
    blocked = await client.get("/api/v1/media/proxy", params={"url": "http://127.0.0.1:8000/secret"})
    assert blocked.status_code == 403

    blocked_https = await client.get("/api/v1/media/proxy", params={"url": "https://evil.example.com/a.jpg"})
    assert blocked_https.status_code == 403
