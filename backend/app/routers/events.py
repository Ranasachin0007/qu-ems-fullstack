from fastapi import APIRouter, HTTPException
from typing import List
from datetime import datetime, timezone
from ..models import Event, EventCreate, EventUpdate
from ..core.supabase_client import supabase

router = APIRouter(prefix="/events", tags=["events"])

@router.get("/", response_model=List[Event])
async def get_events():
    try:
        response = supabase.table("events").select("*").execute()
        return response.data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/", response_model=Event)
async def create_event(event: EventCreate):
    try:
        event_dict = event.model_dump(mode="json", exclude_unset=True)
        # Keep the payload aligned with the database schema.
        event_dict.setdefault("organizer_id", None)
        try:
            response = supabase.table("events").insert(event_dict).execute()
        except Exception as e:
            # If database table lacks newly proposed columns, fallback to base columns
            if "PGRST204" in str(e) or "column" in str(e).lower():
                BASE_COLUMNS = {"id", "title", "description", "date", "location", "organizer_id", "status", "created_at"}
                filtered_dict = {k: v for k, v in event_dict.items() if k in BASE_COLUMNS}
                response = supabase.table("events").insert(filtered_dict).execute()
            else:
                raise
        created_event = response.data[0]
        created_event.setdefault("created_at", datetime.now(timezone.utc).isoformat())
        return created_event
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/{event_id}", response_model=Event)
async def get_event(event_id: str):
    try:
        response = supabase.table("events").select("*").eq("id", event_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="Event not found")
        return response.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/{event_id}", response_model=Event)
async def update_event(event_id: str, event: EventUpdate):
    try:
        event_dict = event.model_dump(mode="json", exclude_unset=True)
        try:
            response = supabase.table("events").update(event_dict).eq("id", event_id).execute()
        except Exception as e:
            # If database table lacks newly proposed columns, fallback to base columns
            if "PGRST204" in str(e) or "column" in str(e).lower():
                BASE_COLUMNS = {"id", "title", "description", "date", "location", "organizer_id", "status", "created_at"}
                filtered_dict = {k: v for k, v in event_dict.items() if k in BASE_COLUMNS}
                response = supabase.table("events").update(filtered_dict).eq("id", event_id).execute()
            else:
                raise
        if not response.data:
            raise HTTPException(status_code=404, detail="Event not found")
        return response.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/{event_id}")
async def delete_event(event_id: str):
    try:
        response = supabase.table("events").delete().eq("id", event_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="Event not found")
        return {"message": "Event deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
