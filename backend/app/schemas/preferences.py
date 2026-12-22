from pydantic import BaseModel, field_validator, model_validator
from typing import List, Literal
import re

_HEX_RE = re.compile(r"^#[0-9A-Fa-f]{6}$")


class ThemeColors(BaseModel):
    background: str
    card: str
    text: str
    secondaryText: str
    heading: str
    subheading: str
    accent: str
    buttonText: str
    border: str

    @field_validator(
        "background",
        "card",
        "text",
        "secondaryText",
        "heading",
        "subheading",
        "accent",
        "buttonText",
        "border",
    )
    @classmethod
    def validate_hex(cls, v: str) -> str:
        if not isinstance(v, str) or not _HEX_RE.match(v):
            raise ValueError("must be a hex color like #RRGGBB")
        return v


class ThemeSlot(BaseModel):
    name: str
    colors: ThemeColors

    @field_validator("name")
    @classmethod
    def validate_name(cls, v: str) -> str:
        if not isinstance(v, str) or not v.strip() or len(v) > 40:
            raise ValueError("name must be 1 to 40 characters")
        return v.strip()


class ThemePreset(BaseModel):
    name: str
    colors: ThemeColors

    @field_validator("name")
    @classmethod
    def validate_name(cls, v: str) -> str:
        if not isinstance(v, str) or not v.strip() or len(v) > 40:
            raise ValueError("name must be 1 to 40 characters")
        return v.strip()


class ThemePrefs(BaseModel):
    v: int = 2
    active: Literal["light", "dark"] = "light"
    slots: dict[str, ThemeSlot]
    presets: List[ThemePreset] = []
    textSize: Literal["small", "medium", "large"] = "medium"
    reduceMotion: bool = False

    @field_validator("presets")
    @classmethod
    def max_presets(cls, v: List[ThemePreset]) -> List[ThemePreset]:
        if len(v) > 8:
            raise ValueError("presets must have at most 8 items")
        return v

    @model_validator(mode="after")
    def validate_slots(self) -> "ThemePrefs":
        keys = set(self.slots.keys())
        if keys != {"light", "dark"}:
            raise ValueError("slots must contain exactly 'light' and 'dark'")
        return self
