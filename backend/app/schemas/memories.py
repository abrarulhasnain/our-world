from pydantic import BaseModel, field_validator
from typing import Optional, List
from datetime import date, datetime


class MemoryCreate(BaseModel):
    title: str
    description: Optional[str] = None
    memory_date: date
    location: Optional[str] = None
    visibility: str = "shared"
    unlock_at: Optional[datetime] = None
    memory_type: str = "regular"
    tag_ids: Optional[List[str]] = []
    media_urls: Optional[List[str]] = []
    media_types: Optional[List[str]] = []  # "image" | "video" | "voice"
    voice_url: Optional[str] = None
    thumbnail_url: Optional[str] = None

    @field_validator("title")
    @classmethod
    def title_not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Title cannot be empty")
        return v.strip()

    @field_validator("visibility")
    @classmethod
    def validate_visibility(cls, v):
        if v not in ("shared", "private", "scheduled"):
            raise ValueError("visibility must be shared, private, or scheduled")
        return v

    @field_validator("memory_type")
    @classmethod
    def validate_type(cls, v):
        if v not in ("regular", "first", "funny", "quote", "voice"):
            raise ValueError("Invalid memory type")
        return v


class MemoryUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    memory_date: Optional[date] = None
    location: Optional[str] = None
    visibility: Optional[str] = None
    unlock_at: Optional[datetime] = None
    is_favorite: Optional[bool] = None
    tag_ids: Optional[List[str]] = None
    media_urls: Optional[List[str]] = None
    media_types: Optional[List[str]] = None
    voice_url: Optional[str] = None
    thumbnail_url: Optional[str] = None


class TagCreate(BaseModel):
    name: str

    @field_validator("name")
    @classmethod
    def name_not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Tag name cannot be empty")
        return v.strip().lower()


class CollectionCreate(BaseModel):
    name: str
    description: Optional[str] = None

    @field_validator("name")
    @classmethod
    def name_not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Collection name cannot be empty")
        return v.strip()


class MilestoneCreate(BaseModel):
    title: str
    description: Optional[str] = None
    milestone_date: date
    category: str = "custom"
    memory_id: Optional[str] = None

    @field_validator("category")
    @classmethod
    def validate_category(cls, v):
        valid = [
            "first_message", "first_call", "first_meeting",
            "first_picture", "first_date", "first_gift",
            "first_trip", "first_i_love_you", "custom"
        ]
        if v not in valid:
            raise ValueError(f"category must be one of {valid}")
        return v


class QuoteCreate(BaseModel):
    content: str
    said_by: str
    context: Optional[str] = None
    quote_date: Optional[date] = None

    @field_validator("content")
    @classmethod
    def content_not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Quote content cannot be empty")
        return v.strip()
