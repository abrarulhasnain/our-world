from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import date


class ProfileCreate(BaseModel):
    display_name: str
    date_of_birth: Optional[date] = None
    avatar_url: Optional[str] = None

    @field_validator("display_name")
    @classmethod
    def name_must_not_be_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Display name cannot be empty")
        return v.strip()


class ProfileUpdate(BaseModel):
    display_name: Optional[str] = None
    date_of_birth: Optional[date] = None
    avatar_url: Optional[str] = None


class ProfileResponse(BaseModel):
    id: str
    display_name: str
    avatar_url: Optional[str] = None
    date_of_birth: Optional[date] = None
    created_at: str
    updated_at: str


class UserResponse(BaseModel):
    id: str
    email: str
    profile: Optional[ProfileResponse] = None
    has_profile: bool = False
