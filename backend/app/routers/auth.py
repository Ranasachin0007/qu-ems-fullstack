# pyrefly: ignore [missing-import]
from fastapi import APIRouter, HTTPException, Depends, Header
# pyrefly: ignore [missing-import]
from pydantic import BaseModel
from ..models import UserCreate, UserLogin
from ..core.supabase_client import supabase
from ..core.config import settings
import urllib.request
import json

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/signup")
async def signup(user: UserCreate):
    try:
        # 1. Create User in Supabase Auth
        response = supabase.auth.sign_up({
            "email": user.email,
            "password": user.password
        })
        
        if not response.user:
            raise HTTPException(status_code=400, detail="Failed to create user")

        # 2. Check if email has active volunteer or head assignments
        assignment_check = supabase.table("assignments")\
            .select("id")\
            .eq("assignee_email", user.email)\
            .eq("status", "ACTIVE")\
            .execute()
            
        role = user.role
        status = "PENDING"
        if assignment_check.data:
            role = "VOLUNTEER"
            status = "VERIFIED"

        # 3. Create Profile in public.profiles
        profile_data = {
            "id": response.user.id,
            "email": user.email,
            "full_name": user.full_name,
            "roll_number": user.roll_number,
            "role": role,
            "course": user.course,
            "status": status
        }
        
        profile_response = supabase.table("profiles").insert(profile_data).execute()
        
        return {
            "user": response.user,
            "profile": profile_response.data[0] if profile_response.data else None
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"Signup Error: {str(e)}") # Add logging
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/login")
async def login(user: UserLogin):
    try:
        # 1. Check if email exists in our profiles databank
        profile_check = supabase.table("profiles").select("id, status").eq("email", user.email).execute()
        if not profile_check.data:
            raise HTTPException(status_code=404, detail="Entity with this email does not exist in databanks.")
            
        # 2. Check if the entity is banned
        if profile_check.data[0].get("status") == "BANNED":
            raise HTTPException(status_code=403, detail="Entity is banned from the network.")

        # 3. Authenticate with Supabase Auth
        response = supabase.auth.sign_in_with_password({
            "email": user.email,
            "password": user.password
        })
        
        if not response.user:
            raise HTTPException(status_code=400, detail="Login failed")

        # 4. Fetch full profile data
        profile_response = supabase.table("profiles").select("*").eq("id", response.user.id).execute()
        profile = profile_response.data[0] if profile_response.data else None
        
        # Combine auth user with profile data
        user_data = response.user.model_dump()
        if profile:
            user_data.update(profile)

        return {
            "session": response.session,
            "user": user_data
        }
    except HTTPException:
        raise
    except Exception as e:
        error_msg = str(e)
        # Make Supabase Auth errors cleaner for the frontend
        if "Invalid login credentials" in error_msg:
            error_msg = "Invalid passkey provided. Access denied."
        raise HTTPException(status_code=400, detail=error_msg)

@router.post("/logout")
async def logout():
    try:
        supabase.auth.sign_out()
        return {"message": "Logged out successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/profile/{user_id}")
async def get_profile(user_id: str):
    try:
        response = supabase.table("profiles").select("*").eq("id", user_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="Profile not found")
        return response.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

class ForgotPasswordRequest(BaseModel):
    email: str

@router.post("/forgot-password")
async def forgot_password(req: ForgotPasswordRequest):
    try:
        supabase.auth.reset_password_for_email(req.email)
        return {"message": "Transmission Sent. Secure links dispatched to datalink."}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

class UpdatePasswordRequest(BaseModel):
    password: str

@router.post("/update-password")
async def update_password(req: UpdatePasswordRequest, authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid authorization header.")
    
    token = authorization.split(" ")[1]
    
    url = f"{settings.SUPABASE_URL.rstrip('/')}/auth/v1/user"
    headers = {
        "Authorization": f"Bearer {token}",
        "apikey": settings.SUPABASE_KEY,
        "Content-Type": "application/json"
    }
    data = json.dumps({"password": req.password}).encode("utf-8")
    
    try:
        req_obj = urllib.request.Request(url, data=data, headers=headers, method="PUT")
        with urllib.request.urlopen(req_obj) as response:
            resp_body = response.read().decode("utf-8")
            return {"message": "Password updated successfully."}
    except Exception as e:
        print(f"Update Password Error: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Failed to update password: {str(e)}")
