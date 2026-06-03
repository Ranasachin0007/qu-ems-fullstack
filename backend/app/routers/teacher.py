from fastapi import APIRouter, HTTPException
from typing import List, Optional
from ..models import Event, Assignment, AssignmentCreate, AssignmentUpdate
from ..core.supabase_client import supabase

router = APIRouter(prefix="/teacher", tags=["teacher"])

@router.get("/pending-approvals", response_model=List[Event])
async def get_pending_approvals():
    try:
        response = supabase.table("events").select("*").eq("status", "PENDING").execute()
        return response.data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/approve/{event_id}")
async def teacher_approve(event_id: str, decision: str):
    try:
        response = supabase.table("events").update({"status": decision}).eq("id", event_id).execute()
        return {"message": f"Event {decision.lower()} successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/assignments", response_model=List[Assignment])
async def get_assignments(
    assignment_type: Optional[str] = None,
    status: Optional[str] = None,
    event_name: Optional[str] = None,
):
    try:
        query = supabase.table("assignments").select("*")
        if assignment_type:
            query = query.eq("assignment_type", assignment_type)
        if status:
            query = query.eq("status", status)
        if event_name:
            query = query.eq("event_name", event_name)
        response = query.execute()
        return response.data
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/assignments", response_model=Assignment)
async def create_assignment(assignment: AssignmentCreate):
    try:
        response = supabase.table("assignments").insert(assignment.model_dump(exclude_none=True)).execute()
        if response.data and response.data[0].get("assignee_email"):
            email = response.data[0]["assignee_email"]
            profile_res = supabase.table("profiles").select("id").eq("email", email).execute()
            if profile_res.data:
                new_role = "EVENT_HEAD" if assignment.assignment_type == "EVENT_HEAD" else "VOLUNTEER"
                supabase.table("profiles").update({"role": new_role, "status": "VERIFIED"}).eq("email", email).execute()
        return response.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.put("/assignments/{assignment_id}", response_model=Assignment)
async def update_assignment(assignment_id: str, assignment: AssignmentUpdate):
    try:
        response = supabase.table("assignments").update(assignment.model_dump(exclude_unset=True, exclude_none=True)).eq("id", assignment_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="Assignment not found")
        return response.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.delete("/assignments/{assignment_id}")
async def delete_assignment(assignment_id: str):
    try:
        existing = supabase.table("assignments").select("id").eq("id", assignment_id).execute()
        if not existing.data:
            raise HTTPException(status_code=404, detail="Assignment not found")
        supabase.table("assignments").delete().eq("id", assignment_id).execute()
        return {"message": "Assignment deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
