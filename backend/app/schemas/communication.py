from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import date, datetime


class IssueCreate(BaseModel):
    title: str
    what_happened: str
    how_it_felt: str
    what_i_wish: Optional[str] = None

    @field_validator("title", "what_happened", "how_it_felt")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()


class IssueRespond(BaseModel):
    response: str


class MisunderstandingCreate(BaseModel):
    title: str

    @field_validator("title")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Title cannot be empty")
        return v.strip()


class PerspectiveSubmit(BaseModel):
    perspective: str

    @field_validator("perspective")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Perspective cannot be empty")
        return v.strip()


class MisunderstandingResolve(BaseModel):
    what_we_learned: Optional[str] = None


class CheckinCreate(BaseModel):
    checkin_date: date
    what_went_well: str
    what_bothered: Optional[str] = None
    what_made_happy: str
    improvement: Optional[str] = None
    additional_note: Optional[str] = None

    @field_validator("what_went_well", "what_made_happy")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()


class AppreciationCreate(BaseModel):
    title: str
    message: str
    unlock_at: Optional[datetime] = None

    @field_validator("title", "message")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()


class ApologyCreate(BaseModel):
    what_happened: str
    my_role: str
    perceived_impact: str
    apology: str
    commitment: str
    need_from_partner: Optional[str] = None

    @field_validator("what_happened", "my_role", "perceived_impact", "apology", "commitment")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()


class EmotionalDraftCreate(BaseModel):
    content: str

    @field_validator("content")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Content cannot be empty")
        return v.strip()


class MoodLog(BaseModel):
    mood: str
    note: Optional[str] = None

    @field_validator("mood")
    @classmethod
    def validate_mood(cls, v):
        valid = ["happy", "loved", "peaceful", "sad", "frustrated",
                 "anxious", "tired", "unwell", "numb", "excited"]
        if v not in valid:
            raise ValueError(f"mood must be one of {valid}")
        return v


class TalkRequestCreate(BaseModel):
    topic: str
    description: Optional[str] = None
    suggested_time: Optional[datetime] = None

    @field_validator("topic")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Topic cannot be empty")
        return v.strip()


class LoveLetterCreate(BaseModel):
    title: str
    content: str
    recipient_id: str
    visibility: str = "private"
    unlock_at: Optional[datetime] = None

    @field_validator("title", "content")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()

    @field_validator("visibility")
    @classmethod
    def validate_visibility(cls, v):
        if v not in ("private", "sent", "scheduled"):
            raise ValueError("visibility must be private, sent, or scheduled")
        return v
