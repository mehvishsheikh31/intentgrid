"""Owner login: argon2 password check and short-lived JWT (step 6.3)."""
from datetime import datetime, timedelta, timezone

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError
from fastapi import Header, HTTPException

from app.config import settings

ALGORITHM = "HS256"
_hasher = PasswordHasher()


def auth_configured() -> bool:
    return bool(settings.owner_password_hash) and len(settings.jwt_secret) >= 32


def verify_password(password: str) -> bool:
    """True only when the password matches the argon2 hash stored in OWNER_PASSWORD_HASH."""
    if not settings.owner_password_hash:
        return False
    try:
        return _hasher.verify(settings.owner_password_hash, password)
    except (VerificationError, InvalidHashError):
        return False


def create_token() -> tuple[str, int]:
    """Returns (token, expires_in_seconds)."""
    expires_in = settings.jwt_minutes * 60
    now = datetime.now(timezone.utc)
    payload = {"sub": "owner", "iat": now, "exp": now + timedelta(seconds=expires_in)}
    return jwt.encode(payload, settings.jwt_secret, algorithm=ALGORITHM), expires_in


def require_owner(authorization: str | None = Header(default=None)) -> str:
    """Dependency for every owner route: needs 'Authorization: Bearer <token>'."""
    scheme, _, token = (authorization or "").partition(" ")
    if scheme.lower() != "bearer" or not token or len(settings.jwt_secret) < 32:
        raise HTTPException(status_code=401, detail="Please log in.")
    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=[ALGORITHM], options={"require": ["exp", "sub"]})
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Your session has expired. Please log in again.")
    return payload["sub"]
