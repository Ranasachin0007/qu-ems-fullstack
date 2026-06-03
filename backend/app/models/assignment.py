from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

class AssignmentBase(BaseModel):
    event_id: Optional[str] = None
    event_name: str
    assignment_type: str = Field(default="VOLUNTEER_TASK")
    assignee_name: str
    assignee_email: Optional[EmailStr] = None
    course: Optional[str] = None
    role: Optional[str] = None
    task: Optional[str] = None
    status: str = "ACTIVE"


class AssignmentCreate(AssignmentBase):
    pass


class AssignmentUpdate(BaseModel):
    event_id: Optional[str] = None
    event_name: Optional[str] = None
    assignment_type: Optional[str] = None
    assignee_name: Optional[str] = None
    assignee_email: Optional[EmailStr] = None
    course: Optional[str] = None
    role: Optional[str] = None
    task: Optional[str] = None
    status: Optional[str] = None


class Assignment(AssignmentBase):
    id: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True
