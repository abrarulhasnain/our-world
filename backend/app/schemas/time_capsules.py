from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime, date
from uuid import UUID


# ─── Time Capsule Schemas ───

class TimeCapsuleCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    unlock_at: datetime


class TimeCapsuleUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = None
    unlock_at: Optional[datetime] = None


class TimeCapsuleItemCreate(BaseModel):
    content_type: str = Field(..., pattern="^(letter|photo|prediction|wish|memory|note)$")
    text_content: Optional[str] = None
    media_id: Optional[UUID] = None


# ─── Mirror Message Schemas ───

class MirrorMessageCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1)
    unlock_at: datetime


class MirrorMessageUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    content: Optional[str] = None
    unlock_at: Optional[datetime] = None


# ─── Unsent Letter Schemas ───

class UnsentLetterCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1)
    to_partner: bool = False
    reveal_at: Optional[datetime] = None


class UnsentLetterUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    content: Optional[str] = None
    reveal_at: Optional[datetime] = None


# ─── Past Letter Schemas ───

class PastLetterCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    content: str = Field(..., min_length=1)
    reflecting_from: date
    shared_with_partner: bool = False


class PastLetterUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    content: Optional[str] = None
    reflecting_from: Optional[date] = None
    shared_with_partner: Optional[bool] = None


# ─── Q&A Schemas ───

class QAQuestionCreate(BaseModel):
    question: str = Field(..., min_length=1, max_length=500)
    source: str = Field(default="custom", pattern="^(system|custom)$")


class QAAnswerCreate(BaseModel):
    answer: str = Field(..., min_length=1)


# ─── Trivia Schemas ───

class TriviaQuestionCreate(BaseModel):
    question: str = Field(..., min_length=1, max_length=500)
    correct_answer: str = Field(..., min_length=1)
    source_entity: Optional[str] = None
    source_id: Optional[UUID] = None


class TriviaAttemptCreate(BaseModel):
    answer: str = Field(..., min_length=1)


# ─── Relationship Season Schemas ───

class RelationshipSeasonCreate(BaseModel):
    season_name: str = Field(..., pattern="^(spring|summer|autumn|winter|custom)$")
    custom_name: Optional[str] = Field(None, max_length=100)
    description: Optional[str] = None
    start_date: date
    end_date: Optional[date] = None


class RelationshipSeasonUpdate(BaseModel):
    season_name: Optional[str] = Field(None, pattern="^(spring|summer|autumn|winter|custom)$")
    custom_name: Optional[str] = Field(None, max_length=100)
    description: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None


# ─── Weekly Challenge Schemas ───

class ChallengeCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    week_start: date
    week_end: date
    source: str = Field(default="custom", pattern="^(system|custom)$")


class ChallengeCompleteCreate(BaseModel):
    note: Optional[str] = None
