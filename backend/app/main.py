from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi.errors import RateLimitExceeded

from app.auth import require_owner
from app.config import settings
from app.routers import auth, contact, discord, internal, policies, reprocess, stats, tickets
from app.security import (
    limiter,
    rate_limit_handler,
    require_api_key,
    unhandled_error_handler,
)

app = FastAPI(title="IntentGrid API")

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, rate_limit_handler)
app.add_exception_handler(Exception, unhandled_error_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins_list,
    allow_methods=["GET", "POST", "PATCH", "PUT", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-API-Key"],
)

app.include_router(contact.router)
app.include_router(auth.router)
# Owner routes need a JWT from POST /api/auth/login.
app.include_router(tickets.router, dependencies=[Depends(require_owner)])
app.include_router(reprocess.router, dependencies=[Depends(require_owner)])
app.include_router(discord.router, dependencies=[Depends(require_owner)])
app.include_router(stats.router, dependencies=[Depends(require_owner)])
app.include_router(policies.router, dependencies=[Depends(require_owner)])
# Machine route (cron job): still uses the API key.
app.include_router(internal.router, dependencies=[Depends(require_api_key)])


@app.get("/api/health")
def health():
    return {"status": "ok"}
