from pydantic import BaseModel
from typing import Any, Optional


class APIResponse(BaseModel):
    """Standard response wrapper for all API endpoints."""
    success: bool
    data: Optional[Any] = None
    message: Optional[str] = None

    @classmethod
    def ok(cls, data: Any = None, message: str = None):
        return cls(success=True, data=data, message=message)

    @classmethod
    def error(cls, message: str, data: Any = None):
        return cls(success=False, data=data, message=message)
