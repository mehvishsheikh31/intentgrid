from app.schemas import ContactSubmission
from repositories.tickets import create_ticket


def make(db, status):
    t = create_ticket(
        db,
        ContactSubmission(name="Asha", email="asha@example.com", category="other", subject="Hi", message="Hello there"),
    )
    t.status = status
    db.commit()
    return t


def test_saving_edit_on_manual_reply_ticket_moves_it_to_awaiting_approval(client, db):
    t = make(db, "needs_manual_reply")
    r = client.patch(f"/api/tickets/{t.id}/draft", json={"final_reply": "Hi Asha, we are on it."})
    assert r.status_code == 200
    assert r.json()["status"] == "awaiting_approval"
    assert client.get(f"/api/tickets/{t.id}").json()["final_reply"] == "Hi Asha, we are on it."


def test_saving_edit_keeps_awaiting_approval_status_and_survives_reload(client, db):
    t = make(db, "awaiting_approval")
    client.patch(f"/api/tickets/{t.id}/draft", json={"final_reply": "Edited text"})
    body = client.get(f"/api/tickets/{t.id}").json()
    assert body["status"] == "awaiting_approval" and body["final_reply"] == "Edited text"


def test_too_long_reply_is_rejected(client, db):
    t = make(db, "awaiting_approval")
    assert client.patch(f"/api/tickets/{t.id}/draft", json={"final_reply": "x" * 5001}).status_code == 422
