from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import date, datetime
from decimal import Decimal


class TreatCreate(BaseModel):
    title: str
    description: Optional[str] = None
    owed_by: str
    owed_to: str
    due_date: Optional[date] = None
    is_spontaneous: bool = False

    @field_validator("title")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Title cannot be empty")
        return v.strip()


class TreatUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    due_date: Optional[date] = None


class WishlistCreate(BaseModel):
    title: str
    description: Optional[str] = None
    priority: int = 0

    @field_validator("title")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Title cannot be empty")
        return v.strip()


class GiftCreate(BaseModel):
    title: str
    description: Optional[str] = None
    recipient_id: str
    estimated_cost: Optional[Decimal] = None
    currency: str = "PKR"
    visibility: str = "secret"
    unlock_at: Optional[datetime] = None
    is_wishlist: bool = False
    occasion: Optional[str] = None

    @field_validator("title")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Title cannot be empty")
        return v.strip()

    @field_validator("visibility")
    @classmethod
    def validate_visibility(cls, v):
        if v not in ("secret", "visible"):
            raise ValueError("visibility must be secret or visible")
        return v


class GiftUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    estimated_cost: Optional[Decimal] = None
    visibility: Optional[str] = None
    unlock_at: Optional[datetime] = None
    occasion: Optional[str] = None


class SurpriseRequest(BaseModel):
    target_user_id: str
