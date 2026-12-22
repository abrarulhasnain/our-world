from fastapi import APIRouter, Depends, Query
from app.core.dependencies import get_current_user_with_relationship
from app.schemas.daily_questions import AnswerCreate
from app.models.common import APIResponse
from app.services.daily_question_service import daily_question_service

router = APIRouter(prefix="/daily-question", tags=["daily-question"])


@router.get("/today", response_model=APIResponse)
def get_today(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Get (or create) today's daily-question assignment for the relationship."""
    result = daily_question_service.get_today(
        user_id=current_user["id"],
        relationship_id=current_user["relationship_id"],
    )
    return APIResponse.ok(data=result)


@router.put("/today/answer", response_model=APIResponse)
def submit_today_answer(
    data: AnswerCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Submit (or update) the caller's answer for today's question."""
    result = daily_question_service.submit_answer(
        user_id=current_user["id"],
        relationship_id=current_user["relationship_id"],
        answer=data.answer,
        selected_option=data.selected_option,
    )
    return APIResponse.ok(data=result, message="Answer saved.")


@router.get("/history", response_model=APIResponse)
def get_history(
    limit: int = Query(20, ge=1, le=50),
    offset: int = Query(0, ge=0),
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Past daily-question assignments (before today), newest first."""
    result = daily_question_service.get_history(
        user_id=current_user["id"],
        relationship_id=current_user["relationship_id"],
        limit=limit,
        offset=offset,
    )
    return APIResponse.ok(data=result)
