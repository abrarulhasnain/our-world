from fastapi import APIRouter, Depends, Query
from typing import Optional
from app.core.dependencies import get_current_user_with_relationship
from app.schemas.know_me import (
    CategoryCreate, EntryCreate, EntryUpdate,
    WantToTryCreate, LoveAboutYouCreate, KnowAboutMeCreate,
    ComfortThingsUpdate, CurrentFavoritesUpdate,
    MentionedItemCreate, ObservationCreate
)
from app.models.common import APIResponse
from app.services.know_me_service import know_me_service

router = APIRouter(prefix="/know-me", tags=["know-me"])


# ─── Categories ────────────────────────────────────────────────────────────

@router.post("/categories", response_model=APIResponse, status_code=201)
async def create_category(
    data: CategoryCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.create_category(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Category created.")


@router.get("/categories", response_model=APIResponse)
async def get_categories(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.get_categories(current_user["relationship_id"])
    return APIResponse.ok(data=result)


@router.delete("/categories/{category_id}", response_model=APIResponse)
async def delete_category(
    category_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    know_me_service.delete_category(current_user["id"], category_id)
    return APIResponse.ok(message="Category deleted.")


# ─── Entries ───────────────────────────────────────────────────────────────

@router.post("/entries", response_model=APIResponse, status_code=201)
async def create_entry(
    data: EntryCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.create_entry(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Entry added.")


@router.get("/entries/{category_id}", response_model=APIResponse)
async def get_entries(
    category_id: str,
    user_id: Optional[str] = None,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    target = user_id or current_user["id"]
    result = know_me_service.get_entries(target, category_id)
    return APIResponse.ok(data=result)


@router.patch("/entries/{entry_id}", response_model=APIResponse)
async def update_entry(
    entry_id: str,
    data: EntryUpdate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.update_entry(current_user["id"], entry_id, data)
    return APIResponse.ok(data=result, message="Entry updated.")


@router.delete("/entries/{entry_id}", response_model=APIResponse)
async def delete_entry(
    entry_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    know_me_service.delete_entry(current_user["id"], entry_id)
    return APIResponse.ok(message="Entry deleted.")


# ─── Want To Try ───────────────────────────────────────────────────────────

@router.post("/want-to-try", response_model=APIResponse, status_code=201)
async def create_want_to_try(
    data: WantToTryCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.create_want_to_try(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Added to your list.")


@router.get("/want-to-try", response_model=APIResponse)
async def get_want_to_try(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.get_want_to_try(
        current_user["id"], current_user["relationship_id"]
    )
    return APIResponse.ok(data=result)


@router.patch("/want-to-try/{item_id}/status", response_model=APIResponse)
async def update_want_to_try_status(
    item_id: str,
    status: str = Query(...),
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.update_want_to_try_status(
        current_user["id"], item_id, status
    )
    return APIResponse.ok(data=result, message="Status updated.")


@router.delete("/want-to-try/{item_id}", response_model=APIResponse)
async def delete_want_to_try(
    item_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    know_me_service.delete_want_to_try(current_user["id"], item_id)
    return APIResponse.ok(message="Deleted.")


# ─── What I Love About You ─────────────────────────────────────────────────

@router.post("/love-about-you", response_model=APIResponse, status_code=201)
async def create_love_entry(
    data: LoveAboutYouCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.create_love_entry(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Love entry added.")


@router.get("/love-about-you", response_model=APIResponse)
async def get_love_entries(
    about_user: Optional[str] = None,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.get_love_entries(
        current_user["id"], current_user["relationship_id"], about_user
    )
    return APIResponse.ok(data=result)


@router.delete("/love-about-you/{entry_id}", response_model=APIResponse)
async def delete_love_entry(
    entry_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    know_me_service.delete_love_entry(current_user["id"], entry_id)
    return APIResponse.ok(message="Deleted.")


# ─── Things I Want You To Know About Me ───────────────────────────────────

@router.post("/know-about-me", response_model=APIResponse, status_code=201)
async def create_know_about_me(
    data: KnowAboutMeCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.create_know_about_me(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Saved.")


@router.get("/know-about-me/{user_id}", response_model=APIResponse)
async def get_know_about_me(
    user_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.get_know_about_me(
        current_user["id"], user_id, current_user["relationship_id"]
    )
    return APIResponse.ok(data=result)


@router.delete("/know-about-me/{entry_id}", response_model=APIResponse)
async def delete_know_about_me(
    entry_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    know_me_service.delete_know_about_me(current_user["id"], entry_id)
    return APIResponse.ok(message="Deleted.")


# ─── Comfort Things ────────────────────────────────────────────────────────

@router.put("/comfort", response_model=APIResponse)
async def upsert_comfort_things(
    data: ComfortThingsUpdate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.upsert_comfort_things(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Comfort things updated.")


@router.get("/comfort/{user_id}", response_model=APIResponse)
async def get_comfort_things(
    user_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.get_comfort_things(
        user_id, current_user["relationship_id"]
    )
    return APIResponse.ok(data=result)


# ─── Current Favorites ─────────────────────────────────────────────────────

@router.put("/favorites", response_model=APIResponse)
async def upsert_current_favorites(
    data: CurrentFavoritesUpdate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.upsert_current_favorites(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Favorites updated.")


@router.get("/favorites/{user_id}", response_model=APIResponse)
async def get_current_favorites(
    user_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.get_current_favorites(
        user_id, current_user["relationship_id"]
    )
    return APIResponse.ok(data=result)


# ─── Mentioned Items ───────────────────────────────────────────────────────

@router.post("/mentioned", response_model=APIResponse, status_code=201)
async def create_mentioned_item(
    data: MentionedItemCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.create_mentioned_item(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Saved.")


@router.get("/mentioned", response_model=APIResponse)
async def get_mentioned_items(
    status: Optional[str] = None,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.get_mentioned_items(
        current_user["id"], current_user["relationship_id"], status
    )
    return APIResponse.ok(data=result)


@router.patch("/mentioned/{item_id}/status", response_model=APIResponse)
async def update_mentioned_status(
    item_id: str,
    status: str = Query(...),
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.update_mentioned_status(
        current_user["id"], item_id, status
    )
    return APIResponse.ok(data=result, message="Status updated.")


# ─── Observations ──────────────────────────────────────────────────────────

@router.post("/observations", response_model=APIResponse, status_code=201)
async def create_observation(
    data: ObservationCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.create_observation(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Observation saved.")


@router.get("/observations/mine", response_model=APIResponse)
async def get_my_observations(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.get_my_observations(
        current_user["id"], current_user["relationship_id"]
    )
    return APIResponse.ok(data=result)


@router.get("/observations/about-me", response_model=APIResponse)
async def get_observations_about_me(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.get_observations_about_me(
        current_user["id"], current_user["relationship_id"]
    )
    return APIResponse.ok(data=result)


@router.post("/observations/gift", response_model=APIResponse)
async def gift_observations(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = know_me_service.gift_observations(
        current_user["id"], current_user["relationship_id"]
    )
    return APIResponse.ok(data=result, message="All observations gifted to partner.")


@router.delete("/observations/{obs_id}", response_model=APIResponse)
async def delete_observation(
    obs_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    know_me_service.delete_observation(current_user["id"], obs_id)
    return APIResponse.ok(message="Deleted.")
