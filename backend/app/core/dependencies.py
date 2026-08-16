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
    token = credentials.credentials
    payload = verify_supabase_token(token)
    user_id = payload.get("sub")

    try:
        response = supabase_admin.auth.admin.get_user_by_id(user_id)
        if not response or not response.user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found",
            )
        return {"id": user_id, "email": response.user.email}
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate user",
        )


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
