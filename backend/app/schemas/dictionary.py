from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import date


class DictionaryEntryCreate(BaseModel):
    term: str
    meaning: str
    origin_story: Optional[str] = None
    origin_date: Optional[date] = None
    category: str = "phrase"
    memory_id: Optional[str] = None

    @field_validator("term", "meaning")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()

    @field_validator("category")
    @classmethod
    def validate_category(cls, v):
        if v not in ("joke", "phrase", "word", "reference", "custom"):
            raise ValueError("Invalid category")
        return v


class DictionaryEntryUpdate(BaseModel):
    term: Optional[str] = None
    meaning: Optional[str] = None
    origin_story: Optional[str] = None
    origin_date: Optional[date] = None
    category: Optional[str] = None


class OurLanguageCreate(BaseModel):
    real_word: str
    our_meaning: str
    usage_example: Optional[str] = None
    category: str = "random"

    @field_validator("real_word", "our_meaning")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()

    @field_validator("category")
    @classmethod
    def validate_category(cls, v):
        if v not in ("food", "places", "people", "feelings", "actions", "random"):
            raise ValueError("Invalid category")
        return v


class OurSongCreate(BaseModel):
    title: str
    artist: Optional[str] = None
    category: str = "custom"
    note: Optional[str] = None
    spotify_url: Optional[str] = None
    youtube_url: Optional[str] = None

    @field_validator("title")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Title cannot be empty")
        return v.strip()

    @field_validator("category")
    @classmethod
    def validate_category(cls, v):
        valid = ["our_song", "reminds_me", "road_trip",
                 "bad_days", "happy", "late_night", "custom"]
        if v not in valid:
            raise ValueError("Invalid category")
        return v


class BannedWordCreate(BaseModel):
    word: str
    reason: Optional[str] = None

    @field_validator("word")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Word cannot be empty")
        return v.strip()


class LateNightThoughtCreate(BaseModel):
    content: str
    thought_type: str = "thought"
    shared_with_partner: bool = False

    @field_validator("content")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Content cannot be empty")
        return v.strip()

    @field_validator("thought_type")
    @classmethod
    def validate_type(cls, v):
        if v not in ("thought", "cant_sleep", "starter", "feeling"):
            raise ValueError("Invalid thought type")
        return v


class WordPromiseCreate(BaseModel):
    word: str
    meaning: str
    occasion: Optional[str] = None

    @field_validator("word", "meaning")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()


class OurPlaceCreate(BaseModel):
    our_name: str
    real_name: Optional[str] = None
    meaning: str
    location: Optional[str] = None
    memory_id: Optional[str] = None

    @field_validator("our_name", "meaning")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()


class ThingThatIsOursCreate(BaseModel):
    category: str = "custom"
    label: str
    value: str
    story: Optional[str] = None

    @field_validator("label", "value")
    @classmethod
    def not_empty(cls, v):
        if not v or not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()

    @field_validator("category")
    @classmethod
    def validate_category(cls, v):
        valid = ["number", "color", "time", "weather",
                 "food", "place", "song", "custom"]
        if v not in valid:
            raise ValueError("Invalid category")
        return v
