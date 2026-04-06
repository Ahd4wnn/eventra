from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Guest, Registration
from schemas import GuestOut
from typing import List
from datetime import datetime

router = APIRouter(prefix="/guests", tags=["Guests"])

@router.get("", response_model=List[GuestOut])
def get_guests(db: Session = Depends(get_db)):
    return db.query(Guest).join(Registration).order_by(Registration.registered_at.desc()).all()

@router.patch("/{id}/checkin", response_model=GuestOut)
def toggle_checkin(id: int, db: Session = Depends(get_db)):
    guest = db.query(Guest).filter(Guest.id == id).first()
    if not guest:
        raise HTTPException(status_code=404, detail="Guest not found")
    
    guest.checked_in = not guest.checked_in
    if guest.checked_in:
        guest.checked_in_at = datetime.utcnow()
    else:
        guest.checked_in_at = None
        
    db.commit()
    db.refresh(guest)
    return guest

@router.get("/stats")
def get_guest_stats(db: Session = Depends(get_db)):
    total = db.query(Guest).count()
    checked_in = db.query(Guest).filter(Guest.checked_in == True).count()
    pending = total - checked_in
    return {
        "total": total,
        "checked_in": checked_in,
        "pending": pending
    }
