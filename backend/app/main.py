import logging
import time

from fastapi import Depends, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi.errors import RateLimitExceeded
from sqlalchemy.exc import OperationalError

from app.auth import require_owner
from app.config import settings
from app.logging_config import setup_logging
from app.routers import auth, contact, discord, internal, policies, reprocess, stats, tickets
from app.security import (
    limiter,
    rate_limit_handler,
    require_api_key,
    unhandled_error_handler,
)

setup_logging()
logger = logging.getLogger("intentgrid.http")

app = FastAPI(title="IntentGrid API")


@app.middleware("http")
async def log_requests(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    ms = (time.perf_counter() - start) * 1000
    logger.info("method=%s path=%s status=%s ms=%.0f",
                request.method, request.url.path, response.status_code, ms)
    return response


@app.exception_handler(OperationalError)
async def database_error_handler(request: Request, exc: OperationalError):
    logger.error("Database unavailable on path=%s (%s)", request.url.path, type(exc.orig).__name__)
    return JSONResponse(status_code=503,
                        content={"detail": "Database is busy. Please try again in a moment."})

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
