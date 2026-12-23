import logging

from fastapi.testclient import TestClient

from app.logging_config import SafeFormatter, scrub
from app.main import app


def test_scrub_hides_email_and_phone():
    out = scrub("mail samiya@example.com phone +91 98765 43210 ticket 16")
    assert out == "mail [email] phone [phone] ticket 16"


def test_formatter_scrubs_message():
    record = logging.LogRecord("x", logging.INFO, "f", 1, "from %s", ("a@b.com",), None)
    assert "a@b.com" not in SafeFormatter().format(record)


def test_request_is_logged_without_query(caplog):
    with caplog.at_level(logging.INFO, logger="intentgrid.http"):
        assert TestClient(app).get("/api/health?q=secretword").status_code == 200
    assert "path=/api/health status=200" in caplog.text
    assert "secretword" not in "".join(
        r.getMessage() for r in caplog.records if r.name == "intentgrid.http"
    )
