from pydantic import BaseModel, EmailStr, Field
from typing import Optional

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    roll_number: Optional[str] = Field(None, pattern=r'^\d{8}$')
    role: str = "STUDENT"
    course: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str
