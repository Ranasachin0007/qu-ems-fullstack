from fastapi import APIRouter, HTTPException, Header
from typing import List
from ..models import Profile, ProfileUpdate, Event, EventCreate, EventUpdate
from ..core.supabase_client import supabase

router = APIRouter(prefix="/admin", tags=["admin"])

# --- USER MANAGEMENT ---
@router.get("/users", response_model=List[Profile])
async def get_all_users(authorization: str = Header(None)):
    try:
        current_user_email = None
        if authorization and authorization.startswith("Bearer "):
            token = authorization.split(" ")[1]
            try:
                user_res = supabase.auth.get_user(token)
                if user_res and user_res.user:
                    current_user_email = user_res.user.email
            except Exception:
                pass

        response = supabase.table("profiles").select("*").execute()
        data = response.data
        if current_user_email:
            data = [u for u in data if u.get("email") != current_user_email]
        return data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/users/{user_id}/status", response_model=Profile)
async def update_user_status(user_id: str, status: str):
    try:
        response = supabase.table("profiles").update({"status": status}).eq("id", user_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="User not found")
        return response.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/users/{user_id}")
async def delete_user(user_id: str):
    try:
        # Note: This only deletes from profiles, not Supabase Auth
        response = supabase.table("profiles").delete().eq("id", user_id).execute()
        return {"message": "User purged from database"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# --- EVENT MANAGEMENT (OVERRIDE) ---
@router.get("/events", response_model=List[Event])
async def admin_get_events():
    try:
        response = supabase.table("events").select("*").execute()
        return response.data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/events/{event_id}/approve", response_model=Event)
async def approve_event(event_id: str, status: str = "VERIFIED"):
    try:
        response = supabase.table("events").update({"status": status}).eq("id", event_id).execute()
        return response.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

# --- ANALYTICS ---
@router.get("/stats")
async def get_system_stats():
    try:
        users_count = supabase.table("profiles").select("id", count="exact").execute().count
        events_count = supabase.table("events").select("id", count="exact").execute().count
        pending_events = supabase.table("events").select("id", count="exact").eq("status", "PENDING").execute().count
        
        return {
            "total_users": users_count,
            "total_events": events_count,
            "pending_directives": pending_events,
            "system_status": "NOMINAL"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
