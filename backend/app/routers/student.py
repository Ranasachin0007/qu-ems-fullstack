import json
from fastapi import APIRouter, HTTPException
from typing import List
from datetime import datetime, timezone
from ..models import Event, Registration, RegistrationBase, TicketResponse
from ..core.supabase_client import supabase

router = APIRouter(prefix="/student", tags=["student"])

@router.get("/events", response_model=List[Event])
async def get_available_events():
    try:
        current_time = datetime.now(timezone.utc).isoformat()
        response = supabase.table("events").select("*").eq("status", "VERIFIED").gte("date", current_time).execute()
        return response.data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/register", response_model=Registration)
async def register_for_event(reg: RegistrationBase):
    try:
        event_res = supabase.table("events").select("date").eq("id", reg.event_id).execute()
        if not event_res.data:
            raise HTTPException(status_code=404, detail="Event not found")
        
        event_date_str = event_res.data[0].get("date")
        if event_date_str:
            if event_date_str.endswith('Z'):
                event_date_str = event_date_str[:-1] + '+00:00'
            event_date = datetime.fromisoformat(event_date_str)
            if event_date.tzinfo is None:
                event_date = event_date.replace(tzinfo=timezone.utc)
            if event_date < datetime.now(timezone.utc):
                raise HTTPException(status_code=400, detail="Cannot register for an event that has already passed")

        response = supabase.table("registrations").insert(reg.model_dump()).execute()
        registration = response.data[0]
        registration.setdefault("registered_at", datetime.now(timezone.utc).isoformat())

        event_res = supabase.table("events").select("description").eq("id", reg.event_id).execute()
        if event_res.data:
            desc_str = event_res.data[0].get("description") or ""
            try:
                metadata = json.loads(desc_str)
            except Exception:
                metadata = {"notes": desc_str} if desc_str else {}
            
            registered_count = metadata.get("registered", 0)
            try:
                registered_count = int(registered_count)
            except (ValueError, TypeError):
                registered_count = 0
            
            metadata["registered"] = registered_count + 1
            supabase.table("events").update({"description": json.dumps(metadata)}).eq("id", reg.event_id).execute()

        return registration
    except HTTPException:
        raise
    except Exception as e:
        print(f"Registration Error: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/my-tickets/{user_id}", response_model=List[TicketResponse])
async def get_my_tickets(user_id: str):
    try:
        response = supabase.table("registrations")\
            .select("event_id, events(*)")\
            .eq("user_id", user_id)\
            .execute()
      
        attendance_res = supabase.table("attendance")\
            .select("event_id, status")\
            .eq("user_id", user_id)\
            .execute()
        attendance_map = {att["event_id"]: att["status"] for att in (attendance_res.data or [])}

        events = []
        for item in response.data:
            if item.get("events"):
                evt = item["events"]
                evt["attendance_status"] = attendance_map.get(evt["id"], "PENDING")
                events.append(evt)
        return events
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
