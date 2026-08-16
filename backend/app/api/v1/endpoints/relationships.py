from fastapi import APIRouter, Depends
from app.core.dependencies import get_current_user, get_current_user_with_relationship
from app.schemas.relationships import RelationshipCreate, InviteAccept
from app.models.common import APIResponse
from app.services.relationship_service import relationship_service

router = APIRouter(prefix="/relationships", tags=["relationships"])


@router.post("", response_model=APIResponse, status_code=201)
async def create_relationship(
    data: RelationshipCreate,
    current_user: dict = Depends(get_current_user),
):
    """Creates a new relationship. Creator becomes the first partner."""
    relationship = relationship_service.create_relationship(current_user["id"], data)
    return APIResponse.ok(data=relationship, message="Relationship created")


@router.get("/me", response_model=APIResponse)
async def get_my_relationship(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Returns the current user relationship."""
    relationship = relationship_service.get_relationship_for_user(current_user["id"])
    return APIResponse.ok(data=relationship)


@router.post("/me/invites", response_model=APIResponse)
async def create_invite(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Generates an invite code for the partner to join."""
    invite = relationship_service.create_invite(current_user["id"])
    return APIResponse.ok(data=invite, message="Share this code with your partner.")


@router.post("/invites/accept", response_model=APIResponse)
async def accept_invite(
    data: InviteAccept,
    current_user: dict = Depends(get_current_user),
):
    """Accepts an invite code and joins the relationship."""
    relationship = relationship_service.accept_invite(current_user["id"], data.invite_code)
    return APIResponse.ok(data=relationship, message="You have joined the relationship.")


@router.get("/me/partner", response_model=APIResponse)
async def get_partner(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Returns the partner profile."""
    partner = relationship_service.get_partner(
        current_user["id"], current_user["relationship_id"]
    )
    return APIResponse.ok(data=partner)
