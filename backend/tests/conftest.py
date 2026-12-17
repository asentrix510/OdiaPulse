"""Pytest fixtures providing an isolated temporary database and shared AsyncClient."""

from __future__ import annotations

import os
import tempfile
from typing import AsyncGenerator

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient

# Override DATABASE_URL before importing app modules so tests never touch dev DB
_tmp_db = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_tmp_db.close()

os.environ["DATABASE_URL"] = f"sqlite+aiosqlite:///{_tmp_db.name}"
os.environ["ENABLE_SCHEDULER"] = "false"

from app.cache import cache  # noqa: E402
from app.database.session import AsyncSessionLocal, engine, init_db  # noqa: E402
from app.festivals.services import seed_festivals  # noqa: E402
from app.main import app  # noqa: E402
from app.middleware import clear_rate_limit_state  # noqa: E402
from app.news.services import seed_fallback_news_if_empty  # noqa: E402


@pytest_asyncio.fixture(scope="session", autouse=True)
async def _setup_test_db() -> AsyncGenerator[None, None]:
    """Initialize tables and seed festivals/baseline news once per test session."""
    await init_db()
    async with AsyncSessionLocal() as db:
        await seed_festivals(db)
        await seed_fallback_news_if_empty(db)
    yield
    await engine.dispose()
    try:
        os.unlink(_tmp_db.name)
    except OSError:
        pass


@pytest.fixture(autouse=True)
def _clear_cache() -> None:
    """Ensure each test starts with an empty cache and clean rate-limit buckets."""
    cache.clear()
    clear_rate_limit_state()


@pytest_asyncio.fixture
async def client() -> AsyncGenerator[AsyncClient, None]:
    """Shared ASGI test client."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
