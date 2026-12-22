from typing import Optional
from pydantic import BaseModel, field_validator


class AnswerCreate(BaseModel):
    answer: str = ""
    selected_option: Optional[str] = None

    @field_validator("answer")
    @classmethod
    def validate_answer(cls, v: str) -> str:
        stripped = (v or "").strip()
        if len(stripped) > 2000:
            raise ValueError("Answer must be at most 2000 characters")
        return stripped
