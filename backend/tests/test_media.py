"""Tests for Wikimedia Commons real media endpoints and 30-district places dataset."""

from unittest.mock import AsyncMock, patch

from httpx import AsyncClient

from app.media.places_data import CULTURAL_HIGHLIGHT_WIKI_TITLES, DISTRICT_PLACES


def test_all_30_districts_have_10_real_places() -> None:
    assert len(DISTRICT_PLACES) == 30
    for slug, places in DISTRICT_PLACES.items():
        assert len(places) == 10, f"Expected 10 places for {slug}, got {len(places)}"
    assert CULTURAL_HIGHLIGHT_WIKI_TITLES["Raghurajpur Pattachitra"] == "Pattachitra"


async def test_media_places_and_culture_endpoints(client: AsyncClient) -> None:
    fake_wiki = {
        "Lingaraja Temple": (
            "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Lingaraj.jpg/800px-Lingaraj.jpg",
            "https://en.wikipedia.org/wiki/Lingaraja_Temple",
        ),
        "Pattachitra": (
            "https://upload.wikimedia.org/wikipedia/commons/7/7d/Odisha_Pattachitara.jpg",
            "https://en.wikipedia.org/wiki/Pattachitra",
        ),
    }

    with (
        patch(
            "app.media.services._batch_fetch_wikipedia_thumbnails",
            new=AsyncMock(return_value=fake_wiki),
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
        assert payload["places"][0]["name"]["en"] == "Lingaraja Temple"
        assert payload["places"][0]["image_url"].startswith("https://thumb.wikimedia.org/")

        culture_resp = await client.get(
            "/api/v1/media/culture", params={"title": "Raghurajpur Pattachitra"}
        )
        assert culture_resp.status_code == 200
        c_data = culture_resp.json()
        assert c_data["image_url"] == "https://upload.wikimedia.org/wikipedia/commons/7/7d/Odisha_Pattachitara.jpg"
        assert c_data["attribution"] == "Wikimedia Commons"
