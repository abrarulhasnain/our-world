from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import date, datetime


class CalendarEventCreate(BaseModel):
    title: str
    description: Optional[str] = None
    start_at: datetime
    end_at: Optional[datetime] = None
    all_day: bool = False
    location: Optional[str] = None
    category: str = "custom"
    recurrence_rule: Optional[str] = None
    color: Optional[str] = None

    @field_validator("title")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Title cannot be empty")
        return v.strip()

    @field_validator("category")
    @classmethod
    def validate_category(cls, v):
        valid = ["anniversary", "birthday", "trip", "university",
                 "personal", "treat", "gift", "custom"]
        if v not in valid:
            raise ValueError(f"category must be one of {valid}")
        return v


class CalendarEventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    start_at: Optional[datetime] = None
    end_at: Optional[datetime] = None
    all_day: Optional[bool] = None
    location: Optional[str] = None
    category: Optional[str] = None
    color: Optional[str] = None


class ImportantDateCreate(BaseModel):
    title: str
    description: Optional[str] = None
    date: date
    category: str = "custom"
    is_recurring: bool = False
    memory_id: Optional[str] = None

    @field_validator("title")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Title cannot be empty")
        return v.strip()

    @field_validator("category")
    @classmethod
    def validate_category(cls, v):
        valid = ["first_message", "first_call", "first_meeting",
                 "first_date", "anniversary", "birthday",
                 "first_gift", "first_trip", "custom"]
        if v not in valid:
            raise ValueError(f"category must be one of {valid}")
        return v


class CountdownCreate(BaseModel):
    title: str
    target_date: datetime
    category: str = "custom"
    is_recurring: bool = False
    emoji: Optional[str] = None

    @field_validator("title")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Title cannot be empty")
        return v.strip()

    @field_validator("category")
    @classmethod
    def validate_category(cls, v):
        valid = ["anniversary", "birthday", "trip", "graduation", "custom"]
        if v not in valid:
            raise ValueError(f"category must be one of {valid}")
        return v


class TogetherSinceUpdate(BaseModel):
    together_since: date
