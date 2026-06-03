from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

class ProfileBase(BaseModel):
    full_name: str
    email: EmailStr
    role: str
    course: Optional[str] = None
    status: str = "PENDING"

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    course: Optional[str] = None
    status: Optional[str] = None

class Profile(ProfileBase):
    id: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
