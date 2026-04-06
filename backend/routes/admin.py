from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import AdminSettings, ScheduleItem, Announcement, Registration, Guest
from schemas import AdminSettingsIn, AdminSettingsOut

router = APIRouter(prefix="/admin", tags=["Admin"])

@router.get("/settings", response_model=AdminSettingsOut)
def get_settings(db: Session = Depends(get_db)):
    settings = db.query(AdminSettings).filter(AdminSettings.id == 1).first()
    if not settings:
        raise HTTPException(status_code=404, detail="Settings not found")
    return settings

@router.put("/settings", response_model=AdminSettingsOut)
def update_settings(settings_in: AdminSettingsIn, db: Session = Depends(get_db)):
    settings = db.query(AdminSettings).filter(AdminSettings.id == 1).first()
    if not settings:
        settings = AdminSettings(id=1, **settings_in.dict())
        db.add(settings)
    else:
        for key, value in settings_in.dict().items():
            setattr(settings, key, value)
    db.commit()
    db.refresh(settings)
    return settings

@router.post("/seed")
def seed_db(db: Session = Depends(get_db)):
    settings = db.query(AdminSettings).filter(AdminSettings.id == 1).first()
    if settings:
        return {"message": "Database already seeded."}
    
    # Create default settings
    new_settings = AdminSettings(
        id=1,
        event_code="MK26E0024-Bio-Connections",
        event_name="Profile Forge",
        event_date="2026-03-27",
        event_venue="Karunya University Main Auditorium",
        admin_password_hash="not_used_yet"
    )
    db.add(new_settings)
    
    # Add 3 schedule items
    s1 = ScheduleItem(title="Registration", description="Check-in and collect kits.", start_time="09:00", end_time="10:00", speaker=None, order_index=1)
    s2 = ScheduleItem(title="Inauguration", description="Welcome address.", start_time="10:00", end_time="11:00", speaker="Dr. Smith", order_index=2)
    s3 = ScheduleItem(title="Keynote", description="Industry insights.", start_time="11:00", end_time="12:30", speaker="Mr. Doe", order_index=3)
    db.add_all([s1, s2, s3])

    # Add 1 announcement
    a1 = Announcement(title="Welcome to Profile Forge", body="We are excited to have you here. Please check the schedule for updates.", pinned=True)
    db.add(a1)
    
    db.commit()
    return {"message": "Database seeded successfully."}

@router.delete("/clear-registrations")
def clear_registrations(db: Session = Depends(get_db)):
    db.query(Guest).delete()
    db.query(Registration).delete()
    db.commit()
    return {"message": "All registrations cleared"}

@router.delete("/clear-announcements")
def clear_announcements(db: Session = Depends(get_db)):
    db.query(Announcement).delete()
    db.commit()
    return {"message": "All announcements cleared"}

@router.delete("/clear-schedule")
def clear_schedule(db: Session = Depends(get_db)):
    db.query(ScheduleItem).delete()
    db.commit()
    return {"message": "Schedule cleared"}
