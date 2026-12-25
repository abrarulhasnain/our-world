from fastapi import APIRouter, Depends

from app.core.dependencies import get_current_user_with_relationship
from app.models.common import APIResponse
from app.schemas.chat_import import ChatImportApplyRequest, ChatImportStatsRequest
from app.services.chat_import_service import chat_import_service

router = APIRouter(prefix="/chat-import", tags=["chat-import"])


@router.post("/apply", response_model=APIResponse)
def apply_import(
    body: ChatImportApplyRequest,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Import approved chat-extracted items independently and idempotently."""
    results = chat_import_service.apply_import(
        user_id=current_user["id"],
        relationship_id=current_user["relationship_id"],
        items=body.items,
    )
    return APIResponse.ok(data=results)


@router.put("/stats", response_model=APIResponse)
def save_stats(
    body: ChatImportStatsRequest,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Save sanitized aggregate chat statistics."""
    result = chat_import_service.save_stats(
        relationship_id=current_user["relationship_id"],
        raw_stats=body.stats,
    )
    return APIResponse.ok(data=result, message="Chat stats saved.")


@router.get("/stats", response_model=APIResponse)
def get_stats(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Get saved aggregate chat statistics."""
    result = chat_import_service.get_stats(
        relationship_id=current_user["relationship_id"],
    )
    return APIResponse.ok(data=result)
