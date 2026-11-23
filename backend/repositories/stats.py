from collections import Counter
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Ticket

NEW_STATUSES = ("received", "processing")
RESOLVED_STATUSES = ("sent",)
# Everything else is waiting for the owner or needs attention.
PENDING_STATUSES = (
    "awaiting_approval", "needs_manual_reply", "approved_sending", "send_failed", "workflow_failed",
)


def get_stats(db: Session, days: int = 14, business_id: int = 1) -> dict:
    rows = list(
        db.execute(
            select(
                Ticket.created_at, Ticket.status, Ticket.category,
                Ticket.selected_category, Ticket.loss_risk,
            ).where(Ticket.business_id == business_id)
        )
    )

    status_counts = Counter(r.status for r in rows)
    category_counts = Counter((r.category or r.selected_category) for r in rows)
    risk_counts = Counter((r.loss_risk or "unscored") for r in rows)

    today = datetime.now(timezone.utc).date()
    day_list = [today - timedelta(days=i) for i in range(days - 1, -1, -1)]
    per_day = Counter()
    for r in rows:
        created = r.created_at if r.created_at.tzinfo else r.created_at.replace(tzinfo=timezone.utc)
        per_day[created.astimezone(timezone.utc).date()] += 1

    return {
        "total": len(rows),
        "new": sum(status_counts[s] for s in NEW_STATUSES),
        "pending": sum(status_counts[s] for s in PENDING_STATUSES),
        "resolved": sum(status_counts[s] for s in RESOLVED_STATUSES),
        "high_risk": risk_counts["high"],
        "per_day": [{"date": d.isoformat(), "count": per_day[d]} for d in day_list],
        "by_category": [
            {"category": c, "count": n} for c, n in sorted(category_counts.items(), key=lambda x: (-x[1], x[0]))
        ],
        "by_risk": [{"risk": k, "count": risk_counts[k]} for k in ("high", "medium", "low", "unscored")],
    }


def needs_attention(db: Session, limit: int = 5, business_id: int = 1) -> list[Ticket]:
    stmt = (
        select(Ticket)
        .where(Ticket.business_id == business_id, Ticket.status.in_(PENDING_STATUSES + NEW_STATUSES))
        .order_by(Ticket.priority_score.desc().nulls_last(), Ticket.created_at.desc(), Ticket.id.desc())
        .limit(limit)
    )
    return list(db.scalars(stmt))
