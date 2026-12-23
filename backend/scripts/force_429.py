"""Creates one test ticket and fails it with a fake Gemini 429. Uses no quota."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.db import get_db
from app.schemas import ContactSubmission
from repositories import tickets as ticket_repo
from workflow import llm
from workflow.runner import process_ticket


class Fake429(Exception):
    code = 429


def fail(*args):
    raise Fake429("forced 429")


llm._call_gemini = fail
llm._sleep = lambda seconds: None

sessions = get_db()
db = next(sessions)
try:
    ticket = ticket_repo.create_ticket(db, ContactSubmission(
        name="Test User", email="test@example.com", category=sys.argv[1] if len(sys.argv) > 1 else "complaint",
        subject="Quota test", message="My AeroBook order has not arrived yet.",
    ))
    outcome = process_ticket(db, ticket.id)
    print(f"Ticket {ticket.id}: {outcome.status} | {outcome.error}")
finally:
    sessions.close()
