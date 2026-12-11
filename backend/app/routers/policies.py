from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db import get_db
from app.schemas import PolicyIn
from repositories import policies as policy_repo

router = APIRouter(prefix="/api/policies", tags=["policies"])


class PolicyOut(PolicyIn):
    updated_at: datetime | None = None


def _out(policy) -> PolicyOut:
    return PolicyOut(
        business_name=policy.business_name,
        policy_text=policy.policy_text,
        tone_guidelines=policy.tone_guidelines,
        updated_at=policy.updated_at,
    )


@router.get("", response_model=PolicyOut)
def read_policy(db: Session = Depends(get_db)):
    policy = policy_repo.get_policy(db)
    if policy is None:
        raise HTTPException(status_code=404, detail="No policy saved yet")
    return _out(policy)


@router.put("", response_model=PolicyOut)
def save_policy(body: PolicyIn, db: Session = Depends(get_db)):
    return _out(policy_repo.upsert_policy(db, body))
