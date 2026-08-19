from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import date, datetime
from decimal import Decimal


class FuturePlanCreate(BaseModel):
    title: str
    description: Optional[str] = None
    category: str = "custom"
    status: str = "idea"
    estimated_cost: Optional[Decimal] = None
    currency: str = "PKR"
    priority: int = 0
    planned_date: Optional[date] = None
    best_travel_time: Optional[str] = None
    location: Optional[str] = None
    why_we_want_this: Optional[str] = None

    @field_validator("title")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Title cannot be empty")
        return v.strip()

    @field_validator("category")
    @classmethod
    def validate_category(cls, v):
        valid = ["after_marriage", "dream_trip", "future_home", "bucket_list", "custom"]
        if v not in valid:
            raise ValueError(f"category must be one of {valid}")
        return v

    @field_validator("status")
    @classmethod
    def validate_status(cls, v):
        valid = ["idea", "saved", "planned", "booked", "completed"]
        if v not in valid:
            raise ValueError(f"status must be one of {valid}")
        return v


class FuturePlanUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    estimated_cost: Optional[Decimal] = None
    currency: Optional[str] = None
    priority: Optional[int] = None
    planned_date: Optional[date] = None
    best_travel_time: Optional[str] = None
    location: Optional[str] = None
    why_we_want_this: Optional[str] = None


class SavingsGoalCreate(BaseModel):
    title: str
    target_amount: Decimal
    saved_amount: Decimal = Decimal("0")
    currency: str = "PKR"
    deadline: Optional[date] = None
    future_plan_id: Optional[str] = None

    @field_validator("title")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Title cannot be empty")
        return v.strip()


class SavingsUpdate(BaseModel):
    saved_amount: Decimal


class MapPinCreate(BaseModel):
    place_name: str
    map_type: str = "world"
    x_percent: float
    y_percent: float
    pin_type: str = "dream_trip"
    note: Optional[str] = None
    future_plan_id: Optional[str] = None

    @field_validator("place_name")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Place name cannot be empty")
        return v.strip()

    @field_validator("map_type")
    @classmethod
    def validate_map_type(cls, v):
        if v not in ("world", "pakistan"):
            raise ValueError("map_type must be world or pakistan")
        return v

    @field_validator("pin_type")
    @classmethod
    def validate_pin_type(cls, v):
        valid = ["dream_trip", "after_marriage", "bucket_list", "completed"]
        if v not in valid:
            raise ValueError(f"pin_type must be one of {valid}")
        return v


class MapPinUpdate(BaseModel):
    pin_type: Optional[str] = None
    note: Optional[str] = None
    x_percent: Optional[float] = None
    y_percent: Optional[float] = None


class FiveYearPlanCreate(BaseModel):
    year_number: int
    title: str
    description: Optional[str] = None

    @field_validator("year_number")
    @classmethod
    def validate_year(cls, v):
        if v < 1 or v > 5:
            raise ValueError("year_number must be between 1 and 5")
        return v

    @field_validator("title")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Title cannot be empty")
        return v.strip()


class FiveYearPlanUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None


class PromiseCreate(BaseModel):
    condition: str
    promise: str
    recipient_id: str

    @field_validator("condition", "promise")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()


class FutureLetterCreate(BaseModel):
    title: str
    content: str
    unlock_at: datetime

    @field_validator("title", "content")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()


class FutureMilestoneCreate(BaseModel):
    title: str
    description: Optional[str] = None

    @field_validator("title")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Title cannot be empty")
        return v.strip()
