from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import ScheduleItem
from schemas import ScheduleItemIn, ScheduleItemOut
from typing import List

router = APIRouter(prefix="/schedule", tags=["Schedule"])

@router.get("", response_model=List[ScheduleItemOut])
def get_schedule(db: Session = Depends(get_db)):
    return db.query(ScheduleItem).order_by(ScheduleItem.order_index).all()

@router.post("", response_model=ScheduleItemOut)
def create_schedule_item(item_in: ScheduleItemIn, db: Session = Depends(get_db)):
    item = ScheduleItem(**item_in.dict())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.put("/{id}", response_model=ScheduleItemOut)
def update_schedule_item(id: int, item_in: ScheduleItemIn, db: Session = Depends(get_db)):
    item = db.query(ScheduleItem).filter(ScheduleItem.id == id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    for key, value in item_in.dict().items():
        setattr(item, key, value)
    db.commit()
    db.refresh(item)
    return item

@router.delete("/{id}")
def delete_schedule_item(id: int, db: Session = Depends(get_db)):
    item = db.query(ScheduleItem).filter(ScheduleItem.id == id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    db.delete(item)
    db.commit()
    return {"message": "Deleted successfully"}
