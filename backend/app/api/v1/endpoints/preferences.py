from fastapi import APIRouter, Depends
from app.core.dependencies import get_current_user
from app.schemas.preferences import ThemePrefs
from app.models.common import APIResponse
from app.services.preferences_service import preferences_service

router = APIRouter(prefix="/preferences", tags=["preferences"])


@router.get("/theme", response_model=APIResponse)
def get_theme(
    # Themes are user-specific and must also work before a partner is invited.
    current_user: dict = Depends(get_current_user),
):
    """Get the logged-in user's saved theme preferences."""
    theme = preferences_service.get_theme(current_user["id"])
    return APIResponse.ok(data=theme)


@router.put("/theme", response_model=APIResponse)
def upsert_theme(
    data: ThemePrefs,
    # Themes are user-specific and must also work before a partner is invited.
    current_user: dict = Depends(get_current_user),
):
    """Save (upsert) the logged-in user's theme preferences."""
    result = preferences_service.upsert_theme(current_user["id"], data)
    return APIResponse.ok(data=result, message="Theme saved.")


@router.delete("/theme", response_model=APIResponse)
def delete_theme(
    # Themes are user-specific and must also work before a partner is invited.
    current_user: dict = Depends(get_current_user),
):
    """Delete the logged-in user's theme preferences."""
    preferences_service.delete_theme(current_user["id"])
    return APIResponse.ok(message="Theme removed.")
