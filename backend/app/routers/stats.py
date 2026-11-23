from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.db import get_db
from app.schemas import TicketListItem
from repositories import stats as stats_repo

router = APIRouter(prefix="/api/stats", tags=["stats"])


class DayCount(BaseModel):
    date: str
    count: int


class CategoryCount(BaseModel):
    category: str
    count: int


class RiskCount(BaseModel):
    risk: str
    count: int


class StatsOut(BaseModel):
    total: int
    new: int
    pending: int
    resolved: int
    high_risk: int
    per_day: list[DayCount]
    by_category: list[CategoryCount]
    by_risk: list[RiskCount]
    needs_attention: list[TicketListItem]


@router.get("", response_model=StatsOut)
def get_stats(db: Session = Depends(get_db)):
    data = stats_repo.get_stats(db)
    data["needs_attention"] = stats_repo.needs_attention(db)
    return data
