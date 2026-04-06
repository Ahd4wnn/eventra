from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class Registration(Base):
    __tablename__ = "registrations"
    id = Column(Integer, primary_key=True, autoincrement=True)
    receipt_id = Column(String, unique=True, index=True)
    register_no = Column(String, index=True)
    name = Column(String)
    programme = Column(String)
    amount_paid = Column(Float)
    fee_description = Column(String)
    receipt_date = Column(String)
    verified = Column(Boolean, default=False)
    registered_at = Column(DateTime, default=datetime.utcnow)
    ticket_code = Column(String, unique=True, index=True)

    guest = relationship("Guest", back_populates="registration", uselist=False)

class Guest(Base):
    __tablename__ = "guests"
    id = Column(Integer, primary_key=True)
    registration_id = Column(Integer, ForeignKey("registrations.id"))
    checked_in = Column(Boolean, default=False)
    checked_in_at = Column(DateTime, nullable=True)

    registration = relationship("Registration", back_populates="guest")

class ScheduleItem(Base):
    __tablename__ = "schedule_items"
    id = Column(Integer, primary_key=True)
    title = Column(String)
    description = Column(String)
    start_time = Column(String)
    end_time = Column(String)
    speaker = Column(String, nullable=True)
    order_index = Column(Integer)

class Announcement(Base):
    __tablename__ = "announcements"
    id = Column(Integer, primary_key=True)
    title = Column(String)
    body = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    pinned = Column(Boolean, default=False)

class AdminSettings(Base):
    __tablename__ = "admin_settings"
    id = Column(Integer, primary_key=True, default=1)
    event_code = Column(String)
    event_name = Column(String, default="Profile Forge")
    event_date = Column(String)
    event_venue = Column(String)
    admin_password_hash = Column(String)
