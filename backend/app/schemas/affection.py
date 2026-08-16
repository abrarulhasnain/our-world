from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import date


class SendAffectionRequest(BaseModel):
    affection_type: str
    quantity: int = 1
    message: Optional[str] = None

    @field_validator("affection_type")
    @classmethod
    def validate_type(cls, v):
        if v not in ("kiss", "hug", "love"):
            raise ValueError("affection_type must be kiss, hug, or love")
        return v

    @field_validator("quantity")
    @classmethod
    def validate_quantity(cls, v):
        if v < 1 or v > 20:
            raise ValueError("quantity must be between 1 and 20")
        return v


class SetDeadlineRequest(BaseModel):
    deadline: date


class ChargeFineRequest(BaseModel):
    debt_id: str


class MarkDeliveredRequest(BaseModel):
    debt_id: str


class AffectionStatsResponse(BaseModel):
    kisses_sent: int
    kisses_received: int
    hugs_sent: int
    hugs_received: int
    loves_sent: int
    loves_received: int
    delivered_on_time: int
    missed: int
    xp_total: int
