from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ScheduleItemIn(BaseModel):
    title: str
    description: str
    start_time: str
    end_time: str
    speaker: Optional[str] = None
    order_index: int

class ScheduleItemOut(ScheduleItemIn):
    id: int

    class Config:
        from_attributes = True

class AnnouncementIn(BaseModel):
    title: str
    body: str
    pinned: bool = False

class AnnouncementOut(AnnouncementIn):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class AdminSettingsIn(BaseModel):
    event_code: str
    event_name: str
    event_date: str
    event_venue: str

class AdminSettingsOut(AdminSettingsIn):
    id: int

    class Config:
        from_attributes = True

class RegistrationOut(BaseModel):
    id: int
    receipt_id: str
    register_no: str
    name: str
    programme: str
    amount_paid: float
    fee_description: str
    receipt_date: str
    verified: bool
    registered_at: datetime
    ticket_code: str

    class Config:
        from_attributes = True

class RegistrationGuestOut(BaseModel):
    name: str
    register_no: str

    class Config:
        from_attributes = True

class GuestOut(BaseModel):
    id: int
    registration_id: int
    checked_in: bool
    checked_in_at: Optional[datetime] = None
    registration: RegistrationGuestOut

    class Config:
        from_attributes = True

class VerifyReceiptResponse(BaseModel):
    verified: bool
    message: str
    registration: Optional[RegistrationOut] = None
