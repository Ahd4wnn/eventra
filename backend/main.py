import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from database import engine, Base, SessionLocal
from routes import registrations, guests, schedule, announcements, admin
from models import AdminSettings, ScheduleItem, Announcement

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Eventra API")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(registrations.router, prefix="/api")
app.include_router(guests.router, prefix="/api")
app.include_router(schedule.router, prefix="/api")
app.include_router(announcements.router, prefix="/api")
app.include_router(admin.router, prefix="/api")

@app.on_event("startup")
def startup_event():
    # Auto-seed the database if settings do not exist
    db = SessionLocal()
    try:
        settings = db.query(AdminSettings).filter(AdminSettings.id == 1).first()
        if not settings:
            new_settings = AdminSettings(
                id=1,
                event_code="MK26E0024-Bio-Connections",
                event_name="Profile Forge",
                event_date="2026-03-27",
                event_venue="Karunya University Main Auditorium",
                admin_password_hash="not_used_yet"
            )
            db.add(new_settings)
            
            s1 = ScheduleItem(title="Registration", description="Check-in and collect kits.", start_time="09:00", end_time="10:00", speaker=None, order_index=1)
            s2 = ScheduleItem(title="Inauguration", description="Welcome address.", start_time="10:00", end_time="11:00", speaker="Dr. Smith", order_index=2)
            s3 = ScheduleItem(title="Keynote", description="Industry insights.", start_time="11:00", end_time="12:30", speaker="Mr. Doe", order_index=3)
            db.add_all([s1, s2, s3])

            a1 = Announcement(title="Welcome to Profile Forge", body="We are excited to have you here. Please check the schedule for updates.", pinned=True)
            db.add(a1)
            
            db.commit()
            print("Database seeded automatically on startup.")
    finally:
        db.close()

if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
