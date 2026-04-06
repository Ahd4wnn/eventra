from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import Announcement
from schemas import AnnouncementIn, AnnouncementOut
from typing import List

router = APIRouter(prefix="/announcements", tags=["Announcements"])

@router.get("", response_model=List[AnnouncementOut])
def get_announcements(db: Session = Depends(get_db)):
    return db.query(Announcement).order_by(Announcement.pinned.desc(), Announcement.created_at.desc()).all()

@router.post("", response_model=AnnouncementOut)
def create_announcement(announcement_in: AnnouncementIn, db: Session = Depends(get_db)):
    announcement = Announcement(**announcement_in.dict())
    db.add(announcement)
    db.commit()
    db.refresh(announcement)
    return announcement

@router.delete("/{id}")
def delete_announcement(id: int, db: Session = Depends(get_db)):
    announcement = db.query(Announcement).filter(Announcement.id == id).first()
    if not announcement:
        raise HTTPException(status_code=404, detail="Announcement not found")
    db.delete(announcement)
    db.commit()
    return {"message": "Deleted successfully"}

@router.patch("/{id}/pin", response_model=AnnouncementOut)
def toggle_pin(id: int, db: Session = Depends(get_db)):
    announcement = db.query(Announcement).filter(Announcement.id == id).first()
    if not announcement:
        raise HTTPException(status_code=404, detail="Announcement not found")
    announcement.pinned = not announcement.pinned
    db.commit()
    db.refresh(announcement)
    return announcement
