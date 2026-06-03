from pydantic import BaseModel, model_validator
from typing import Optional
from datetime import datetime
import json

class EventBase(BaseModel):
    title: str
    description: Optional[str] = None
    date: datetime
    location: str
    category: Optional[str] = "Event"
    accent: Optional[str] = "cyan"
    type: Optional[str] = "Free"
    seats: Optional[int] = 100
    speaker: Optional[str] = "TBD"
    credits: Optional[int] = 2
    image: Optional[str] = None
    status: str = "PENDING"

    @model_validator(mode="before")
    @classmethod
    def parse_metadata_from_description(cls, data):
        if isinstance(data, dict):
            desc = data.get("description")
            if desc and isinstance(desc, str):
                try:
                    parsed = json.loads(desc)
                    if isinstance(parsed, dict):
                        if "category" in parsed and parsed["category"]:
                            data.setdefault("category", parsed["category"])
                        if "accent" in parsed and parsed["accent"]:
                            data.setdefault("accent", parsed["accent"])
                        if "image" in parsed and parsed["image"]:
                            data.setdefault("image", parsed["image"])
                        if "capacity" in parsed and parsed["capacity"] is not None:
                            try:
                                data.setdefault("seats", int(parsed["capacity"]))
                            except ValueError:
                                pass
                        if "bounty" in parsed and parsed["bounty"]:
                            try:
                                import re
                                digits = re.findall(r'\d+', parsed["bounty"])
                                if digits:
                                    data.setdefault("credits", int(digits[0]))
                            except Exception:
                                pass
                        if "type" in parsed and parsed["type"]:
                            data.setdefault("type", parsed["type"])
                except Exception:
                    pass
        return data

class EventCreate(EventBase):
    organizer_id: Optional[str] = None

class EventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    date: Optional[datetime] = None
    location: Optional[str] = None
    category: Optional[str] = None
    accent: Optional[str] = None
    type: Optional[str] = None
    seats: Optional[int] = None
    speaker: Optional[str] = None
    credits: Optional[int] = None
    image: Optional[str] = None
    status: Optional[str] = None

class Event(EventBase):
    id: str
    organizer_id: Optional[str]
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class TicketResponse(Event):
    attendance_status: Optional[str] = None
