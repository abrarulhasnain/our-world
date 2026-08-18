from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import date, datetime


class CategoryCreate(BaseModel):
    name: str
    icon: Optional[str] = None

    @field_validator("name")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Name cannot be empty")
        return v.strip()


class EntryCreate(BaseModel):
    category_id: str
    title: str
    value: Optional[str] = None

    @field_validator("title")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Title cannot be empty")
        return v.strip()


class EntryUpdate(BaseModel):
    title: Optional[str] = None
    value: Optional[str] = None


class WantToTryCreate(BaseModel):
    title: str
    description: Optional[str] = None

    @field_validator("title")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Title cannot be empty")
        return v.strip()


class LoveAboutYouCreate(BaseModel):
    content: str
    about_user: str

    @field_validator("content")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Content cannot be empty")
        return v.strip()


class KnowAboutMeCreate(BaseModel):
    content: str
    is_private: bool = False

    @field_validator("content")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Content cannot be empty")
        return v.strip()


class ComfortThingsUpdate(BaseModel):
    comfort_food: Optional[str] = None
    comfort_show: Optional[str] = None
    comfort_activity: Optional[str] = None
    comfort_song: Optional[str] = None
    need_from_partner: Optional[str] = None


class CurrentFavoritesUpdate(BaseModel):
    favorite_song: Optional[str] = None
    favorite_food: Optional[str] = None
    favorite_show: Optional[str] = None
    favorite_place: Optional[str] = None
    current_obsession: Optional[str] = None
    current_mood: Optional[str] = None


class MentionedItemCreate(BaseModel):
    content: str
    mentioned_by: str
    source_date: Optional[date] = None

    @field_validator("content")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Content cannot be empty")
        return v.strip()


class ObservationCreate(BaseModel):
    content: str
    about_user: str
    unlock_at: Optional[datetime] = None

    @field_validator("content")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Content cannot be empty")
        return v.strip()
