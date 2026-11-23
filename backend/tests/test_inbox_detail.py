from app.schemas import ContactSubmission
from repositories.agent_runs import save_agent_run
from repositories.tickets import create_ticket


def make(db, subject="Hi", message="Hello there", loss_risk=None, category=None, status="awaiting_approval"):
    t = create_ticket(
        db,
        ContactSubmission(name="Asha", email="asha@example.com", category="other", subject=subject, message=message),
    )
    t.loss_risk, t.category, t.status = loss_risk, category, status
    db.commit()
    return t


def ids(client, **params):
    return [i["id"] for i in client.get("/api/tickets", params=params).json()["items"]]


def test_risk_filter(client, db):
    hi = make(db, loss_risk="high")
    lo = make(db, loss_risk="low")
    assert hi.id in ids(client, risk="high") and lo.id not in ids(client, risk="high")
    assert client.get("/api/tickets", params={"risk": "extreme"}).status_code == 422


def test_filters_combine_with_search_and_status(client, db):
    a = make(db, subject="Refund zebra", loss_risk="high", category="refund_request")
    b = make(db, subject="Refund zebra", loss_risk="low", category="refund_request")
    c = make(db, subject="Refund zebra", loss_risk="high", category="complaint")
    d = make(db, subject="Refund zebra", loss_risk="high", category="refund_request", status="sent")
    got = ids(client, q="zebra", risk="high", category="refund_request", status=["awaiting_approval", "received"])
    assert got == [a.id] or (a.id in got and not {b.id, c.id, d.id} & set(got))


def test_html_message_comes_back_untouched_as_text(client, db):
    t = make(db, subject="<b>bold</b>", message="<script>alert(1)</script> hello")
    body = client.get(f"/api/tickets/{t.id}").json()
    assert body["subject"] == "<b>bold</b>" and "<script>" in body["message"]


def test_runs_endpoint_returns_timeline(client, db):
    t = make(db)
    save_agent_run(db, t.id, "understanding", 1, {"category": "other"}, 1, 120, "ok")
    save_agent_run(db, t.id, "compliance", 1, None, 0, 0, "skipped", error="simple ticket")
    runs = client.get(f"/api/tickets/{t.id}/runs").json()
    assert [r["agent_name"] for r in runs] == ["understanding", "compliance"]
    assert runs[0]["output_json"] == {"category": "other"} and runs[1]["error"] == "simple ticket"


def test_runs_endpoint_404_and_auth(client, db):
    assert client.get("/api/tickets/999999/runs").status_code == 404
    client.headers.pop("Authorization")
    assert client.get("/api/tickets/1/runs").status_code == 401
