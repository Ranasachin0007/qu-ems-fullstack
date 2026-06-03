from typing import Optional
from datetime import datetime
from .profile import Profile

class RosterItem(Profile):
    passkey: Optional[str] = None
    registration_status: Optional[str] = None
    attendance_status: Optional[str] = None
    attendance_timestamp: Optional[datetime] = None
    marked_by_id: Optional[str] = None

    class Config:
        from_attributes = True
