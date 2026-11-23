from datetime import datetime, timedelta, timezone

import jwt
from argon2 import PasswordHasher

from app.auth import ALGORITHM
from app.config import settings

SECRET = "test-secret-test-secret-test-secret-123"


def setup_login(monkeypatch, password="correct horse"):
    monkeypatch.setattr(settings, "owner_password_hash", PasswordHasher().hash(password))
    monkeypatch.setattr(settings, "jwt_secret", SECRET)


def test_wrong_password_returns_401(client, monkeypatch):
    setup_login(monkeypatch)
    r = client.post("/api/auth/login", json={"password": "nope"})
    assert r.status_code == 401
    assert r.json()["detail"] == "Wrong password."


def test_correct_password_returns_working_token(client, monkeypatch):
    setup_login(monkeypatch)
    r = client.post("/api/auth/login", json={"password": "correct horse"})
    assert r.status_code == 200
    body = r.json()
    assert body["token_type"] == "bearer" and body["expires_in"] == 3600
    client.headers.pop("Authorization")
    assert client.get("/api/tickets").status_code == 401
    ok = client.get("/api/tickets", headers={"Authorization": f"Bearer {body['access_token']}"})
    assert ok.status_code == 200


def test_login_not_configured_returns_503(client, monkeypatch):
    monkeypatch.setattr(settings, "owner_password_hash", "")
    assert client.post("/api/auth/login", json={"password": "x"}).status_code == 503


def test_expired_token_is_rejected(client):
    old = datetime.now(timezone.utc) - timedelta(hours=2)
    token = jwt.encode({"sub": "owner", "iat": old, "exp": old + timedelta(minutes=60)}, SECRET, algorithm=ALGORITHM)
    r = client.get("/api/tickets", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 401


def test_token_signed_with_other_secret_is_rejected(client):
    exp = datetime.now(timezone.utc) + timedelta(minutes=5)
    token = jwt.encode({"sub": "owner", "exp": exp}, "x" * 40, algorithm=ALGORITHM)
    assert client.get("/api/tickets", headers={"Authorization": f"Bearer {token}"}).status_code == 401


def test_empty_password_returns_422(client):
    assert client.post("/api/auth/login", json={"password": ""}).status_code == 422
