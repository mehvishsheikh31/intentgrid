import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app import models  # noqa: F401  (registers the tables)
from app.config import settings, to_sqlalchemy_url
from app.db import Base


@pytest.fixture(scope="session")
def test_engine():
    if not settings.test_database_url:
        pytest.fail("TEST_DATABASE_URL is missing in backend/.env", pytrace=False)
    if settings.test_database_url == settings.database_url:
        pytest.fail("TEST_DATABASE_URL must be a separate Neon branch, not DATABASE_URL", pytrace=False)
    engine = create_engine(to_sqlalchemy_url(settings.test_database_url), pool_pre_ping=True)
    Base.metadata.create_all(engine)
    yield engine
    engine.dispose()


@pytest.fixture()
def db(test_engine):
    connection = test_engine.connect()
    transaction = connection.begin()
    session = Session(
        bind=connection,
        join_transaction_mode="create_savepoint",
        expire_on_commit=False,
    )
    yield session
    session.close()
    transaction.rollback()
    connection.close()


@pytest.fixture()
def client(db):
    """Test client: uses the rolled-back session, a test API key, no rate limit."""
    from fastapi.testclient import TestClient

    from app.db import get_db
    from app.main import app
    from app.security import limiter
    from app.workflow_trigger import get_workflow_starter

    def override_get_db():
        yield db

    from app.auth import create_token

    old_key, old_secret = settings.internal_api_key, settings.jwt_secret
    settings.internal_api_key = "test-key"
    settings.jwt_secret = "test-secret-test-secret-test-secret-123"
    limiter.enabled = False
    limiter.reset()
    app.dependency_overrides[get_db] = override_get_db
    app.dependency_overrides[get_workflow_starter] = lambda: (lambda ticket_id, claimed=False: None)
    with TestClient(app) as c:
        c.headers["X-API-Key"] = "test-key"  # machine routes (/api/internal)
        c.headers["Authorization"] = f"Bearer {create_token()[0]}"  # owner routes
        yield c
    app.dependency_overrides.clear()
    settings.internal_api_key = old_key
    settings.jwt_secret = old_secret
    limiter.enabled = True
    limiter.reset()


@pytest.fixture(autouse=True)
def no_real_discord(monkeypatch):
    """Tests must never post to the real Discord channel."""
    monkeypatch.setattr(settings, "discord_webhook_url", "")
