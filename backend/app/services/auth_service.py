from datetime import datetime, timezone
from fastapi import HTTPException, status
from app.db.client import supabase_admin
from app.schemas.auth import ProfileCreate, ProfileUpdate


class AuthService:

    def get_profile(self, user_id: str) -> dict | None:
        try:
            response = (
                supabase_admin.table("profiles")
                .select("*")
                .eq("id", user_id)
                .maybe_single()
                .execute()
            )
            return response.data if response else None
        except Exception:
            return None

    def create_profile(self, user_id: str, data: ProfileCreate) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        payload = {
            "id": user_id,
            "display_name": data.display_name,
            "avatar_url": data.avatar_url,
            "date_of_birth": str(data.date_of_birth) if data.date_of_birth else None,
            "created_at": now,
            "updated_at": now,
        }
        response = supabase_admin.table("profiles").insert(payload).execute()
        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create profile",
            )
        return response.data[0]

    def update_profile(self, user_id: str, data: ProfileUpdate) -> dict:
        payload = {"updated_at": datetime.now(timezone.utc).isoformat()}
        if data.display_name is not None:
            payload["display_name"] = data.display_name
        if data.avatar_url is not None:
            payload["avatar_url"] = data.avatar_url
        if data.date_of_birth is not None:
            payload["date_of_birth"] = str(data.date_of_birth)

        response = (
            supabase_admin.table("profiles")
            .update(payload)
            .eq("id", user_id)
            .execute()
        )
        if not response.data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Profile not found",
            )
        return response.data[0]


auth_service = AuthService()
