from pydantic import BaseModel
from typing import Optional
from datetime import date


class RelationshipCreate(BaseModel):
    relationship_name: Optional[str] = None
    anniversary_date: Optional[date] = None


class RelationshipUpdate(BaseModel):
    relationship_name: Optional[str] = None
    anniversary_date: Optional[date] = None
    cover_image_url: Optional[str] = None


class InviteAccept(BaseModel):
    invite_code: str


class RelationshipResponse(BaseModel):
    id: str
    relationship_name: Optional[str] = None
    anniversary_date: Optional[date] = None
    cover_image_url: Optional[str] = None
    created_at: str


class PartnerResponse(BaseModel):
    id: str
    display_name: str
    avatar_url: Optional[str] = None
