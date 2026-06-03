from fastapi import APIRouter, HTTPException
from typing import List
from datetime import datetime, timezone
from ..models import AttendanceCreate, Attendance, RosterItem
from ..core.supabase_client import supabase

router = APIRouter(prefix="/volunteer", tags=["volunteer"])

@router.get("/event-attendees/{event_id}", response_model=List[RosterItem])
async def get_event_attendees(event_id: str):
    try:
        registrations = supabase.table("registrations").select("*").eq("event_id", event_id).execute().data or []
        attendance_rows = supabase.table("attendance").select("*").eq("event_id", event_id).execute().data or []
        attendance_map = {row["user_id"]: row for row in attendance_rows if row.get("user_id")}

        profile_ids = [row["user_id"] for row in registrations if row.get("user_id")]
        profiles = []
        if profile_ids:
            profiles = supabase.table("profiles").select("*").in_("id", profile_ids).execute().data or []
        profile_map = {profile["id"]: profile for profile in profiles if profile.get("id")}

        roster = []
        for registration in registrations:
            profile = profile_map.get(registration.get("user_id"))
            if not profile:
                continue
            attendance = attendance_map.get(profile["id"], {})
            roster.append({
                **profile,
                "passkey": profile.get("roll_number") or str(profile.get("id", ""))[:8].upper(),
                "registration_status": registration.get("status"),
                "attendance_status": attendance.get("status"),
                "attendance_timestamp": attendance.get("timestamp"),
                "marked_by_id": attendance.get("marked_by_id"),
            })

        return roster
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/mark-attendance", response_model=Attendance)
async def mark_attendance(att: AttendanceCreate):
    try:
        response = supabase.table("attendance").insert(att.model_dump()).execute()
        attendance = response.data[0]
        attendance.setdefault("timestamp", datetime.now(timezone.utc).isoformat())
        return attendance
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
