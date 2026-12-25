from fastapi import HTTPException, status


def verify_supabase_token(token: str, supabase_client) -> dict:
    """Validate a Supabase access token and return its authenticated user.

    Supabase Auth verifies the token signature and expiry. Never decode a JWT
    with signature verification disabled and treat the resulting subject as
    authenticated.
    """
    try:
        response = supabase_client.auth.get_user(token)
        if not response or not response.user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token",
            )
        user = response.user
        return {"sub": user.id, "email": user.email}
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Could not validate user",
        )
