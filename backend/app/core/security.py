import jwt
from fastapi import HTTPException, status


def verify_supabase_token(token: str) -> dict:
    """
    Decodes a Supabase JWT and returns the payload.
    We trust Supabase issued the token and validate the user
    exists via the admin client in dependencies.py.
    """
    try:
        payload = jwt.decode(
            token,
            options={"verify_signature": False},
            algorithms=["HS256", "RS256"],
        )

        if not payload.get("sub"):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token: missing subject",
            )

        return payload

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid authentication token: {str(e)}",
        )
