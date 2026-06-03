from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class RegistrationBase(BaseModel):
    event_id: str
    user_id: str
    status: str = "REGISTERED"

class Registration(RegistrationBase):
    id: str
    registered_at: Optional[datetime] = None

    class Config:
        from_attributes = True
