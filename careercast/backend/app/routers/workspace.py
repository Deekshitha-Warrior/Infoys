"""Account security and private support records. No outbound messages are sent."""
import re
from typing import Literal
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, model_validator
from sqlalchemy import update
from sqlalchemy.orm import Session
from ..auth import get_current_user, hash_password, verify_password
from ..database import get_db
from ..models import User, AccountSecurity, AccountEvent, SupportTicket, ProductFeedback

router = APIRouter(prefix="/api/workspace", tags=["account security and support"])


class PasswordChange(BaseModel):
    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=8, max_length=72)
    confirm_password: str

    @model_validator(mode="after")
    def valid_password(self):
        value = self.new_password
        if len(value.encode("utf-8")) > 72:
            raise ValueError("Password must fit within 72 UTF-8 bytes")
        if not all(re.search(rule, value) for rule in [r"[a-z]", r"[A-Z]", r"[0-9]", r"[^A-Za-z0-9]"]):
            raise ValueError("Use lowercase, uppercase, a number and a symbol")
        if value != self.confirm_password:
            raise ValueError("Passwords do not match")
        if value == self.current_password:
            raise ValueError("Choose a different password")
        return self


def revoke_sessions(user, db, event):
    if db.get(AccountSecurity, user.user_id) is None:
        db.add(AccountSecurity(user_id=user.user_id, token_version=0))
        db.flush()
    db.execute(update(AccountSecurity).where(AccountSecurity.user_id == user.user_id)
               .values(token_version=AccountSecurity.token_version + 1))
    db.add(AccountEvent(user_id=user.user_id, event=event))


@router.post("/password")
def change_password(payload: PasswordChange, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    try:
        valid = verify_password(payload.current_password, user.password_hash)
    except ValueError:
        valid = False
    if not valid:
        raise HTTPException(400, "Current password is incorrect.")
    user.password_hash = hash_password(payload.new_password)
    revoke_sessions(user, db, "password_changed")
    db.commit()
    return {"saved": True, "sign_in_required": True}


@router.post("/sign-out-all")
def sign_out_all(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    revoke_sessions(user, db, "signed_out_all")
    db.commit()
    return {"saved": True}


@router.get("/activity")
def activity(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return [{"event_id": row.event_id, "event": row.event, "created_at": row.created_at}
            for row in db.query(AccountEvent).filter_by(user_id=user.user_id)
            .order_by(AccountEvent.event_id.desc()).limit(30)]


class TicketInput(BaseModel):
    subject: str = Field(min_length=3, max_length=160)
    message: str = Field(min_length=10, max_length=3000)
    model_config = {"str_strip_whitespace": True}


def ticket_out(row):
    return {"ticket_id": row.ticket_id, "subject": row.subject, "message": row.message,
            "status": row.status, "created_at": row.created_at}


@router.get("/tickets")
def tickets(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return [ticket_out(row) for row in db.query(SupportTicket).filter_by(user_id=user.user_id)
            .order_by(SupportTicket.ticket_id.desc()).limit(50)]


@router.post("/tickets", status_code=201)
def create_ticket(payload: TicketInput, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    row = SupportTicket(user_id=user.user_id, **payload.model_dump())
    db.add(row); db.commit(); db.refresh(row)
    return ticket_out(row)


@router.post("/tickets/{ticket_id}/close")
def close_ticket(ticket_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    row = db.query(SupportTicket).filter_by(ticket_id=ticket_id, user_id=user.user_id).first()
    if row is None:
        raise HTTPException(404, "Ticket not found")
    row.status = "closed"
    db.commit()
    return ticket_out(row)


class FeedbackInput(BaseModel):
    rating: int = Field(strict=True, ge=1, le=5)
    category: Literal["usability", "learning", "reports", "other"]
    comment: str = Field(default="", max_length=1500)


@router.post("/feedback", status_code=201)
def feedback(payload: FeedbackInput, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    row = ProductFeedback(user_id=user.user_id, **payload.model_dump())
    db.add(row); db.commit()
    return {"saved": True}
