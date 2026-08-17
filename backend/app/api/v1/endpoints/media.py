from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.core.dependencies import get_current_user_with_relationship
from app.models.common import APIResponse
from app.services.media_service import media_service
from app.services.memory_service import memory_service

router = APIRouter(prefix="/media", tags=["media"])


class UploadUrlRequest(BaseModel):
    filename: str
    media_type: str


class RegisterMediaRequest(BaseModel):
    storage_path: str
    original_filename: str
    mime_type: str
    file_size: int
    media_type: str
    memory_id: str = None
    display_order: int = 0


@router.post("/upload-url", response_model=APIResponse)
async def get_upload_url(
    data: UploadUrlRequest,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Get a signed URL to upload a file directly to Supabase Storage."""
    result = media_service.get_upload_url(
        user_id=current_user["id"],
        relationship_id=current_user["relationship_id"],
        filename=data.filename,
        media_type=data.media_type,
    )
    return APIResponse.ok(data=result)


@router.post("/register", response_model=APIResponse, status_code=201)
async def register_media(
    data: RegisterMediaRequest,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Register uploaded file metadata and optionally attach to a memory."""
    media = media_service.register_media(
        user_id=current_user["id"],
        relationship_id=current_user["relationship_id"],
        storage_path=data.storage_path,
        original_filename=data.original_filename,
        mime_type=data.mime_type,
        file_size=data.file_size,
        media_type=data.media_type,
    )

    if data.memory_id:
        media_service.attach_media_to_memory(
            memory_id=data.memory_id,
            media_id=media["id"],
            display_order=data.display_order,
        )

    return APIResponse.ok(data=media, message="Media registered.")


@router.get("/{memory_id}/files", response_model=APIResponse)
async def get_memory_files(
    memory_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Get all files attached to a memory."""
    memory_service.get_memory(
        user_id=current_user["id"],
        memory_id=memory_id,
        relationship_id=current_user["relationship_id"],
    )
    files = media_service.get_memory_media(memory_id)
    return APIResponse.ok(data=files)
