from fastapi import APIRouter, Depends, status
from app.core.dependencies import get_current_user
from app.schemas.auth import ProfileCreate, ProfileUpdate
from app.models.common import APIResponse
from app.services.auth_service import auth_service

router = APIRouter(prefix="/auth", tags=["auth"])


@router.get("/me", response_model=APIResponse)
async def get_me(current_user: dict = Depends(get_current_user)):
    """Returns the authenticated user and their profile."""
    profile = auth_service.get_profile(current_user["id"])
    return APIResponse.ok(data={
        "id": current_user["id"],
        "email": current_user["email"],
        "profile": profile,
        "has_profile": profile is not None,
    })


@router.post("/profile", response_model=APIResponse, status_code=status.HTTP_201_CREATED)
async def create_profile(
    data: ProfileCreate,
    current_user: dict = Depends(get_current_user),
):
    """Creates a profile for the authenticated user after first login."""
    profile = auth_service.create_profile(current_user["id"], data)
    return APIResponse.ok(data=profile, message="Profile created successfully")


@router.patch("/profile", response_model=APIResponse)
async def update_profile(
    data: ProfileUpdate,
    current_user: dict = Depends(get_current_user),
):
    """Updates the authenticated user profile."""
    profile = auth_service.update_profile(current_user["id"], data)
    return APIResponse.ok(data=profile, message="Profile updated successfully")
