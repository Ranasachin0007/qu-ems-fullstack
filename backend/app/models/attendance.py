from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class AttendanceBase(BaseModel):
    event_id: str
    user_id: str
    status: str = "PRESENT"

class AttendanceCreate(AttendanceBase):
    marked_by_id: str

class Attendance(AttendanceBase):
    id: str
    marked_by_id: str
    timestamp: Optional[datetime] = None

    class Config:
        from_attributes = True
