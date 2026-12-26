from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.core.security import verify_supabase_token
from app.db.client import supabase_admin

bearer_scheme = HTTPBearer()


def _first_row(response) -> dict | None:
    """Return a row from either PostgREST response shape.

    ``maybe_single()`` returns ``None`` for an empty result in current
    supabase-py releases, while some clients/wrappers return a one-item list.
    """
    if response is None:
        return None
    data = response if isinstance(response, (dict, list)) else getattr(response, "data", None)
    if isinstance(data, list):
        return data[0] if data and isinstance(data[0], dict) else None
    return data if isinstance(data, dict) else None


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
        .limit(1)
        .execute()
    )

    row = _first_row(response)
    relationship_id = row.get("relationship_id") if row else None
    if not relationship_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not part of any relationship yet.",
        )

    current_user["relationship_id"] = relationship_id
    return current_user
