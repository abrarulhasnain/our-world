from fastapi import APIRouter, Depends, Query
from typing import Optional
from app.core.dependencies import get_current_user_with_relationship
from app.schemas.treats import (
    TreatCreate, TreatUpdate, WishlistCreate,
    GiftCreate, GiftUpdate, SurpriseRequest
)
from app.models.common import APIResponse
from app.services.treats_service import treats_service

router = APIRouter(prefix="/treats", tags=["treats"])


# ─── Treats ────────────────────────────────────────────────────────────────

@router.post("", response_model=APIResponse, status_code=201)
async def create_treat(
    data: TreatCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = treats_service.create_treat(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Treat created.")


@router.get("", response_model=APIResponse)
async def get_treats(
    status: Optional[str] = None,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = treats_service.get_treats(
        current_user["relationship_id"], status, current_user["id"]
    )
    return APIResponse.ok(data=result)


@router.patch("/{treat_id}", response_model=APIResponse)
async def update_treat(
    treat_id: str,
    data: TreatUpdate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = treats_service.update_treat(
        treat_id, current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Treat updated.")


@router.post("/{treat_id}/complete", response_model=APIResponse)
async def complete_treat(
    treat_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = treats_service.complete_treat(
        current_user["id"], treat_id, current_user["relationship_id"]
    )
    return APIResponse.ok(data=result, message="Treat completed!")


@router.delete("/{treat_id}", response_model=APIResponse)
async def delete_treat(
    treat_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    treats_service.delete_treat(treat_id, current_user["relationship_id"])
    return APIResponse.ok(message="Treat cancelled.")


# ─── Random & Surprise ─────────────────────────────────────────────────────

@router.post("/random", response_model=APIResponse)
async def generate_random_treat(
    target_user_id: str = Query(...),
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = treats_service.generate_random_treat(
        current_user["id"], current_user["relationship_id"], target_user_id
    )
    return APIResponse.ok(data=result)


@router.post("/surprise", response_model=APIResponse)
async def surprise_partner(
    data: SurpriseRequest,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = treats_service.surprise_partner(
        current_user["id"], current_user["relationship_id"], data.target_user_id
    )
    return APIResponse.ok(data=result, message=result["message"])


# ─── Treat Calendar ────────────────────────────────────────────────────────

@router.get("/calendar", response_model=APIResponse)
async def get_treat_calendar(
    month: Optional[str] = None,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = treats_service.get_treat_calendar(
        current_user["relationship_id"], month
    )
    return APIResponse.ok(data=result)


# ─── Treat Stats ───────────────────────────────────────────────────────────

@router.get("/stats", response_model=APIResponse)
async def get_stats(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = treats_service.get_stats(
        current_user["id"], current_user["relationship_id"]
    )
    return APIResponse.ok(data=result)


# ─── Treat Wishlist ────────────────────────────────────────────────────────

@router.post("/wishlist", response_model=APIResponse, status_code=201)
async def create_wishlist_item(
    data: WishlistCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = treats_service.create_wishlist_item(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Added to wishlist.")


@router.get("/wishlist", response_model=APIResponse)
async def get_wishlist(
    user_id: Optional[str] = None,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = treats_service.get_wishlist(
        current_user["relationship_id"], user_id
    )
    return APIResponse.ok(data=result)


@router.patch("/wishlist/{item_id}/status", response_model=APIResponse)
async def update_wishlist_status(
    item_id: str,
    status: str = Query(...),
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = treats_service.update_wishlist_item(
        item_id, current_user["relationship_id"], status
    )
    return APIResponse.ok(data=result, message="Status updated.")


@router.delete("/wishlist/{item_id}", response_model=APIResponse)
async def delete_wishlist_item(
    item_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    treats_service.delete_wishlist_item(item_id, current_user["id"])
    return APIResponse.ok(message="Removed from wishlist.")


# ─── Gifts ─────────────────────────────────────────────────────────────────

@router.post("/gifts", response_model=APIResponse, status_code=201)
async def create_gift(
    data: GiftCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = treats_service.create_gift(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Gift saved.")


@router.get("/gifts", response_model=APIResponse)
async def get_gifts(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = treats_service.get_gifts(
        current_user["id"], current_user["relationship_id"]
    )
    return APIResponse.ok(data=result)


@router.patch("/gifts/{gift_id}", response_model=APIResponse)
async def update_gift(
    gift_id: str,
    data: GiftUpdate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = treats_service.update_gift(
        current_user["id"], gift_id, current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Gift updated.")


@router.delete("/gifts/{gift_id}", response_model=APIResponse)
async def delete_gift(
    gift_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    treats_service.delete_gift(current_user["id"], gift_id)
    return APIResponse.ok(message="Gift deleted.")


@router.get("/gifts/wishlist", response_model=APIResponse)
async def get_gift_wishlist(
    user_id: Optional[str] = None,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = treats_service.get_gift_wishlist(
        current_user["relationship_id"], user_id
    )
    return APIResponse.ok(data=result)
