from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

from app.auth import auth_configured, create_token, verify_password
from app.security import limiter

router = APIRouter(prefix="/api/auth", tags=["auth"])


class LoginIn(BaseModel):
    password: str = Field(min_length=1, max_length=200)


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int


@router.post("/login", response_model=TokenOut)
@limiter.limit("10/minute")
def login(request: Request, body: LoginIn):
    if not auth_configured():
        raise HTTPException(status_code=503, detail="Login is not set up on the server.")
    if not verify_password(body.password):
        raise HTTPException(status_code=401, detail="Wrong password.")
    token, expires_in = create_token()
    return TokenOut(access_token=token, expires_in=expires_in)
