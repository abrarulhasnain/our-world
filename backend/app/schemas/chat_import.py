from pydantic import BaseModel, field_validator
from typing import Any, Dict, List


class ChatImportItem(BaseModel):
    id: str
    type: str
    data: Dict[str, Any]

    @field_validator("id", "type")
    @classmethod
    def not_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()


class ChatImportApplyRequest(BaseModel):
    items: List[ChatImportItem]

    @field_validator("items")
    @classmethod
    def max_100_items(cls, v: List[ChatImportItem]) -> List[ChatImportItem]:
        if len(v) > 100:
            raise ValueError("Maximum 100 items allowed per call")
        return v


class ChatImportStatsRequest(BaseModel):
    stats: Dict[str, Any]
