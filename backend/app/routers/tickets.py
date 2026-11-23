from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db import get_db
from app.schemas import AgentRunOut, DraftUpdate, TicketOut, TicketPage, TicketStatus
from repositories import tickets as ticket_repo
from repositories.agent_runs import list_agent_runs

router = APIRouter(prefix="/api/tickets", tags=["tickets"])

LOCKED_STATUSES = {"approved_sending", "sent"}


@router.get("", response_model=TicketPage)
def list_tickets(
    status: list[TicketStatus] | None = Query(default=None),
    category: str | None = None,
    risk: Literal["low", "medium", "high"] | None = None,
    q: str | None = Query(default=None, max_length=100),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
):
    items, total = ticket_repo.list_tickets(
        db, statuses=status, category=category, loss_risk=risk, q=q, limit=limit, offset=offset
    )
    return TicketPage(items=items, total=total, limit=limit, offset=offset)


@router.get("/{ticket_id}", response_model=TicketOut)
def get_ticket(ticket_id: int, db: Session = Depends(get_db)):
    ticket = ticket_repo.get_ticket(db, ticket_id)
    if ticket is None:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return ticket


@router.get("/{ticket_id}/runs", response_model=list[AgentRunOut])
def get_ticket_runs(ticket_id: int, db: Session = Depends(get_db)):
    """Agent runs of one ticket, oldest first (for the workflow timeline)."""
    if ticket_repo.get_ticket(db, ticket_id) is None:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return list_agent_runs(db, ticket_id)


@router.patch("/{ticket_id}/draft", response_model=TicketOut)
def edit_draft(ticket_id: int, body: DraftUpdate, db: Session = Depends(get_db)):
    ticket = ticket_repo.get_ticket(db, ticket_id)
    if ticket is None:
        raise HTTPException(status_code=404, detail="Ticket not found")
    if ticket.status in LOCKED_STATUSES:
        raise HTTPException(status_code=409, detail="This reply is already sent or sending")
    return ticket_repo.update_draft(db, ticket_id, body.final_reply)


@router.post("/{ticket_id}/approve", status_code=501)
def approve_ticket(ticket_id: int):
    """Stub. Real approval and Gmail sending arrive in Phase 7."""
    return {"detail": "Not implemented yet"}
