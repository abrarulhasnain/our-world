from fastapi import APIRouter, Depends, Body
from app.core.dependencies import get_current_user_with_relationship
from app.schemas.affection import SendAffectionRequest, SetDeadlineRequest, ChargeFineRequest
from app.models.common import APIResponse
from app.services.affection_service import affection_service

router = APIRouter(prefix="/affection", tags=["affection"])


@router.post("/send", response_model=APIResponse)
async def send_affection(
    data: SendAffectionRequest,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Send a kiss, hug, love, rose, or compliment to your partner."""
    result = affection_service.send_affection(
        sender_id=current_user["id"],
        relationship_id=current_user["relationship_id"],
        affection_type=data.affection_type,
        quantity=data.quantity,
        message=data.message,
    )
    return APIResponse.ok(data=result, message=f"{data.affection_type} sent!")


@router.get("/debts", response_model=APIResponse)
async def get_debts(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Get all pending debts — what you owe and what partner owes you."""
    result = affection_service.get_debts(
        user_id=current_user["id"],
        relationship_id=current_user["relationship_id"],
    )
    return APIResponse.ok(data=result)


@router.post("/debts/{debt_id}/deadline", response_model=APIResponse)
async def set_deadline(
    debt_id: str,
    data: SetDeadlineRequest,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Receiver sets a deadline for the sender to deliver."""
    result = affection_service.set_deadline(
        user_id=current_user["id"],
        debt_id=debt_id,
        deadline=data.deadline,
    )
    return APIResponse.ok(data=result, message="Deadline set.")


@router.post("/debts/{debt_id}/deliver", response_model=APIResponse)
async def mark_delivered(
    debt_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Receiver marks the debt as delivered in real life."""
    result = affection_service.mark_delivered(
        user_id=current_user["id"],
        debt_id=debt_id,
    )
    return APIResponse.ok(data=result, message="Marked as delivered!")


@router.post("/debts/{debt_id}/fine", response_model=APIResponse)
async def charge_fine(
    debt_id: str,
    data: ChargeFineRequest = Body(default=ChargeFineRequest()),
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Receiver charges a random fine for a missed deadline."""
    result = affection_service.charge_fine(
        user_id=current_user["id"],
        debt_id=debt_id,
        dare=data.dare,
    )
    return APIResponse.ok(
        data=result,
        message=f"Fine charged: {result['fine']}",
    )


@router.get("/stats", response_model=APIResponse)
async def get_stats(
    month: str = None,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Get affection statistics. Pass ?month=2026-08 for monthly stats."""
    result = affection_service.get_stats(
        user_id=current_user["id"],
        relationship_id=current_user["relationship_id"],
        month=month,
    )
    return APIResponse.ok(data=result)


@router.get("/streak", response_model=APIResponse)
async def get_streak(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Get current and longest streak."""
    result = affection_service.get_streak(
        user_id=current_user["id"],
        relationship_id=current_user["relationship_id"],
    )
    return APIResponse.ok(data=result)
