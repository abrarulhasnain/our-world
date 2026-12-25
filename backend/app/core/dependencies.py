from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.core.security import verify_supabase_token
from app.db.client import supabase_admin

bearer_scheme = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
) -> dict:
    """
    Validates the Bearer token and returns the authenticated user.
    Used on every protected route.
    """
    payload = verify_supabase_token(credentials.credentials, supabase_admin)
    return {"id": payload["sub"], "email": payload["email"]}


async def get_current_user_with_relationship(
    current_user: dict = Depends(get_current_user),
) -> dict:
    """
    Extends get_current_user by also loading the relationship_id.
    Use on routes that need relationship context.
    """
    user_id = current_user["id"]

    response = (
        supabase_admin.table("relationship_members")
        .select("relationship_id")
        .eq("user_id", user_id)
        .maybe_single()
        .execute()
    )

    if not response.data:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not part of any relationship yet.",
        )

    current_user["relationship_id"] = response.data["relationship_id"]
    return current_user
