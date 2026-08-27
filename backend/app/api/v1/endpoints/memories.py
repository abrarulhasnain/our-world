from fastapi import APIRouter, Depends, Query
from typing import Optional
from pydantic import BaseModel
from app.core.dependencies import get_current_user_with_relationship
from app.schemas.memories import (
    MemoryCreate, MemoryUpdate, TagCreate,
    CollectionCreate, MilestoneCreate, QuoteCreate
)
from app.models.common import APIResponse
from app.services.memory_service import memory_service

router = APIRouter(prefix="/memories", tags=["memories"])


@router.post("", response_model=APIResponse, status_code=201)
async def create_memory(
    data: MemoryCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Create a new memory."""
    result = memory_service.create_memory(
        user_id=current_user["id"],
        relationship_id=current_user["relationship_id"],
        data=data,
    )
    return APIResponse.ok(data=result, message="Memory created.")


@router.get("", response_model=APIResponse)
async def get_memories(
    search: Optional[str] = None,
    tag_id: Optional[str] = None,
    memory_type: Optional[str] = None,
    created_by: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Get all accessible memories with optional filters."""
    result = memory_service.get_memories(
        user_id=current_user["id"],
        relationship_id=current_user["relationship_id"],
        search=search,
        tag_id=tag_id,
        memory_type=memory_type,
        created_by=created_by,
        date_from=date_from,
        date_to=date_to,
        limit=limit,
        offset=offset,
    )
    return APIResponse.ok(data=result)


@router.get("/on-this-day", response_model=APIResponse)
async def on_this_day(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Get memories from this day in previous years."""
    result = memory_service.get_on_this_day(
        user_id=current_user["id"],
        relationship_id=current_user["relationship_id"],
    )
    return APIResponse.ok(data=result)


@router.get("/memory-of-the-day", response_model=APIResponse)
async def memory_of_the_day(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Get a random memory for the dashboard."""
    result = memory_service.get_memory_of_the_day(
        user_id=current_user["id"],
        relationship_id=current_user["relationship_id"],
    )
    return APIResponse.ok(data=result)


@router.get("/{memory_id}", response_model=APIResponse)
async def get_memory(
    memory_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Get a single memory by ID."""
    result = memory_service.get_memory(
        user_id=current_user["id"],
        memory_id=memory_id,
        relationship_id=current_user["relationship_id"],
    )
    return APIResponse.ok(data=result)


@router.patch("/{memory_id}", response_model=APIResponse)
async def update_memory(
    memory_id: str,
    data: MemoryUpdate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Update a memory."""
    result = memory_service.update_memory(
        user_id=current_user["id"],
        memory_id=memory_id,
        relationship_id=current_user["relationship_id"],
        data=data,
    )
    return APIResponse.ok(data=result, message="Memory updated.")


@router.delete("/{memory_id}", response_model=APIResponse)
async def delete_memory(
    memory_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    """Delete a memory (per-user for shared, hard delete for private)."""
    memory_service.delete_memory(
        user_id=current_user["id"],
        memory_id=memory_id,
        relationship_id=current_user["relationship_id"],
    )
    return APIResponse.ok(message="Memory removed.")


# ─── Tags ──────────────────────────────────────────────────────────────────

@router.post("/tags/create", response_model=APIResponse, status_code=201)
async def create_tag(
    data: TagCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = memory_service.create_tag(
        user_id=current_user["id"],
        relationship_id=current_user["relationship_id"],
        data=data,
    )
    return APIResponse.ok(data=result, message="Tag created.")


@router.get("/tags/all", response_model=APIResponse)
async def get_tags(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = memory_service.get_tags(current_user["relationship_id"])
    return APIResponse.ok(data=result)


# ─── Collections ───────────────────────────────────────────────────────────

@router.post("/collections/create", response_model=APIResponse, status_code=201)
async def create_collection(
    data: CollectionCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = memory_service.create_collection(
        user_id=current_user["id"],
        relationship_id=current_user["relationship_id"],
        data=data,
    )
    return APIResponse.ok(data=result, message="Collection created.")


@router.get("/collections/all", response_model=APIResponse)
async def get_collections(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = memory_service.get_collections(current_user["relationship_id"])
    return APIResponse.ok(data=result)


class CollectionItemRequest(BaseModel):
    resource_type: str
    resource_id: str


@router.get("/collections/{collection_id}/items", response_model=APIResponse)
async def get_collection_items(
    collection_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = memory_service.get_collection_items(
        collection_id=collection_id,
    )
    return APIResponse.ok(data=result)


@router.post("/collections/{collection_id}/items", response_model=APIResponse)
async def add_to_collection(
    collection_id: str,
    data: CollectionItemRequest,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = memory_service.add_to_collection(
        user_id=current_user["id"],
        collection_id=collection_id,
        resource_type=data.resource_type,
        resource_id=data.resource_id,
    )
    return APIResponse.ok(data=result, message="Added to collection.")


@router.delete("/collections/{collection_id}/items/{resource_id}", response_model=APIResponse)
async def remove_from_collection(
    collection_id: str,
    resource_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    memory_service.remove_from_collection(
        user_id=current_user["id"],
        collection_id=collection_id,
        resource_id=resource_id,
    )
    return APIResponse.ok(message="Removed from collection.")


# ─── Milestones / Firsts ───────────────────────────────────────────────────

@router.post("/milestones/create", response_model=APIResponse, status_code=201)
async def create_milestone(
    data: MilestoneCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = memory_service.create_milestone(
        user_id=current_user["id"],
        relationship_id=current_user["relationship_id"],
        data=data,
    )
    return APIResponse.ok(data=result, message="Milestone saved.")


@router.get("/milestones/all", response_model=APIResponse)
async def get_milestones(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = memory_service.get_milestones(current_user["relationship_id"])
    return APIResponse.ok(data=result)


# ─── Quotes ────────────────────────────────────────────────────────────────

@router.post("/quotes/create", response_model=APIResponse, status_code=201)
async def create_quote(
    data: QuoteCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = memory_service.create_quote(
        user_id=current_user["id"],
        relationship_id=current_user["relationship_id"],
        data=data,
    )
    return APIResponse.ok(data=result, message="Quote saved.")


@router.get("/quotes/all", response_model=APIResponse)
async def get_quotes(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = memory_service.get_quotes(current_user["relationship_id"])
    return APIResponse.ok(data=result)
