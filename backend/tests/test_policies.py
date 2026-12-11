BODY = {"business_name": "TechNest", "policy_text": "Returns in 10 days.", "tone_guidelines": "Polite."}


def test_save_then_read(client):
    assert client.put("/api/policies", json=BODY).status_code == 200
    res = client.get("/api/policies")
    assert res.status_code == 200
    assert res.json()["policy_text"] == "Returns in 10 days."


def test_empty_text_rejected(client):
    assert client.put("/api/policies", json={**BODY, "policy_text": "  "}).status_code == 422


def test_needs_login(client):
    del client.headers["Authorization"]
    assert client.get("/api/policies").status_code == 401
