import os
import base64
import json
import random
import string
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from database import get_db
from models import Registration, Guest, AdminSettings
from schemas import VerifyReceiptResponse, RegistrationOut
from openai import OpenAI

router = APIRouter(prefix="/register", tags=["Registration"])

def generate_ticket_code(length=8):
    characters = string.ascii_uppercase + string.digits
    return ''.join(random.choice(characters) for i in range(length))

@router.post("/verify-receipt", response_model=VerifyReceiptResponse)
async def verify_receipt(file: UploadFile = File(...), db: Session = Depends(get_db)):
    settings = db.query(AdminSettings).filter(AdminSettings.id == 1).first()
    if not settings:
        return VerifyReceiptResponse(verified=False, message="Admin settings not configured.")

    contents = await file.read()
    base64_image = base64.b64encode(contents).decode("utf-8")
    
    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        return VerifyReceiptResponse(verified=False, message="OpenAI API key not configured on server.")
    
    client = OpenAI(api_key=api_key)
    prompt = "You are a receipt parser for Karunya Institute of Technology and Sciences fee receipts. Extract the following fields from the receipt image and return ONLY a JSON object with keys: receipt_id, register_no, name, programme, amount_paid, fee_description, receipt_date. If a field is not found, use null. Do not include any explanation or markdown."
    
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {
                    "role": "system",
                    "content": prompt
                },
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:{file.content_type};base64,{base64_image}"
                            }
                        }
                    ]
                }
            ],
            max_tokens=300,
        )
        
        reply = response.choices[0].message.content.strip()
        if reply.startswith("```json"):
            reply = reply[7:-3]
        elif reply.startswith("```"):
            reply = reply[3:-3]
            
        data = json.loads(reply)
    except Exception as e:
        return VerifyReceiptResponse(verified=False, message=f"Failed to parse receipt image: {str(e)}")
        
    receipt_id = data.get("receipt_id")
    register_no = data.get("register_no")
    name = data.get("name")
    programme = data.get("programme")
    amount_paid = data.get("amount_paid")
    fee_description = data.get("fee_description")
    receipt_date = data.get("receipt_date")

    if not receipt_id:
        return VerifyReceiptResponse(verified=False, message="Could not find receipt ID.")
    if amount_paid is None:
        return VerifyReceiptResponse(verified=False, message="Could not find amount paid.")
    if not fee_description:
        return VerifyReceiptResponse(verified=False, message="Could not find fee description.")

    try:
        amount = float(amount_paid)
    except ValueError:
        return VerifyReceiptResponse(verified=False, message="Invalid amount format.")

    if amount < 100:
        return VerifyReceiptResponse(verified=False, message="Amount paid is less than the required minimum of 100.")
        
    event_code = settings.event_code.lower() if settings.event_code else ""
    if event_code not in fee_description.lower():
        return VerifyReceiptResponse(verified=False, message="Fee description does not match the valid event code.")
        
    existing_reg = db.query(Registration).filter(Registration.receipt_id == receipt_id).first()
    if existing_reg:
        return VerifyReceiptResponse(verified=False, message="This receipt has already been used to register.")
        
    ticket_code = generate_ticket_code()
    while db.query(Registration).filter(Registration.ticket_code == ticket_code).first():
        ticket_code = generate_ticket_code()
        
    new_registration = Registration(
        receipt_id=receipt_id,
        register_no=register_no,
        name=name,
        programme=programme,
        amount_paid=amount,
        fee_description=fee_description,
        receipt_date=receipt_date,
        verified=True,
        ticket_code=ticket_code
    )
    db.add(new_registration)
    db.commit()
    db.refresh(new_registration)
    
    new_guest = Guest(
        registration_id=new_registration.id,
        checked_in=False
    )
    db.add(new_guest)
    db.commit()
    
    db.refresh(new_registration)
    
    return VerifyReceiptResponse(
        verified=True,
        message="Receipt verified and registration successful.",
        registration=new_registration
    )
