from datetime import datetime, timedelta, timezone

from app.schemas import ContactSubmission
from repositories.tickets import create_ticket


def make(db, status="received", category="other", loss_risk=None, priority=None, days_ago=0):
    t = create_ticket(
        db,
        ContactSubmission(name="Asha", email="asha@example.com", category="other", subject="Hi", message="Hello there"),
    )
    t.status, t.category, t.loss_risk, t.priority_score = status, category, loss_risk, priority
    t.created_at = datetime.now(timezone.utc) - timedelta(days=days_ago)
    db.commit()
    return t


def base(client):
    return client.get("/api/stats").json()


def test_stats_requires_login(client):
    client.headers.pop("Authorization")
    assert client.get("/api/stats").status_code == 401


def test_stats_counts_match_database(client, db):
    b = base(client)  # the test database may already hold rows
    make(db, "received")
    make(db, "awaiting_approval", "complaint", "high", 9.0)
    make(db, "needs_manual_reply", "complaint", "medium", 5.0)
    make(db, "sent", "order_status", "low", 1.0, days_ago=3)
    s = base(client)
    assert s["total"] == b["total"] + 4
    assert s["new"] == b["new"] + 1
    assert s["pending"] == b["pending"] + 2
    assert s["resolved"] == b["resolved"] + 1
    assert s["high_risk"] == b["high_risk"] + 1


def test_per_day_has_14_days_oldest_first_with_zeros(client, db):
    make(db, days_ago=3)
    days = base(client)["per_day"]
    assert len(days) == 14
    assert [d["date"] for d in days] == sorted(d["date"] for d in days)
    assert all(d["count"] >= 0 for d in days)
    assert days[-4]["count"] >= 1


def test_needs_attention_sorted_by_priority_and_skips_sent(client, db):
    low = make(db, "awaiting_approval", priority=2.0)
    high = make(db, "awaiting_approval", priority=999.0)
    done = make(db, "sent", priority=5000.0)
    ids = [t["id"] for t in base(client)["needs_attention"]]
    assert ids[0] == high.id
    assert done.id not in ids
    assert len(ids) <= 5
    assert low.id in ids or len(ids) == 5
