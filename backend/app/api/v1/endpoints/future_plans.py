from fastapi import APIRouter, Depends, Query
from typing import Optional
from app.core.dependencies import get_current_user_with_relationship
from app.schemas.future_plans import (
    FuturePlanCreate, FuturePlanUpdate, SavingsGoalCreate,
    SavingsUpdate, MapPinCreate, MapPinUpdate,
    FiveYearPlanCreate, FiveYearPlanUpdate,
    PromiseCreate, FutureLetterCreate, FutureMilestoneCreate
)
from app.models.common import APIResponse
from app.services.future_plans_service import future_plans_service

router = APIRouter(prefix="/future-plans", tags=["future-plans"])


# ─── Core Plans ────────────────────────────────────────────────────────────

@router.post("", response_model=APIResponse, status_code=201)
async def create_plan(
    data: FuturePlanCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.create_plan(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Plan created.")


@router.get("", response_model=APIResponse)
async def get_plans(
    category: Optional[str] = None,
    status: Optional[str] = None,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.get_plans(
        current_user["relationship_id"], category, status
    )
    return APIResponse.ok(data=result)


# ─── Savings Goals ─────────────────────────────────────────────────────────

@router.post("/savings/create", response_model=APIResponse, status_code=201)
async def create_savings_goal(
    data: SavingsGoalCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.create_savings_goal(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Savings goal created.")


@router.get("/savings/all", response_model=APIResponse)
async def get_savings_goals(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.get_savings_goals(current_user["relationship_id"])
    return APIResponse.ok(data=result)


@router.patch("/savings/{goal_id}", response_model=APIResponse)
async def update_savings(
    goal_id: str,
    data: SavingsUpdate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.update_savings(
        current_user["id"], goal_id, current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Savings updated.")


# ─── Dream Map Pins ────────────────────────────────────────────────────────

@router.post("/map/pins", response_model=APIResponse, status_code=201)
async def create_pin(
    data: MapPinCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.create_pin(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Pin added to map.")


@router.get("/map/pins", response_model=APIResponse)
async def get_pins(
    map_type: Optional[str] = None,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.get_pins(
        current_user["relationship_id"], map_type
    )
    return APIResponse.ok(data=result)


@router.patch("/map/pins/{pin_id}", response_model=APIResponse)
async def update_pin(
    pin_id: str,
    data: MapPinUpdate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.update_pin(
        pin_id, current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Pin updated.")


@router.delete("/map/pins/{pin_id}", response_model=APIResponse)
async def delete_pin(
    pin_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    future_plans_service.delete_pin(pin_id, current_user["relationship_id"])
    return APIResponse.ok(message="Pin removed.")


# ─── 5 Year Plan ───────────────────────────────────────────────────────────

@router.get("/five-year", response_model=APIResponse)
async def get_five_year_plan(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.get_five_year_plan(current_user["relationship_id"])
    return APIResponse.ok(data=result)


@router.post("/five-year", response_model=APIResponse, status_code=201)
async def create_five_year_entry(
    data: FiveYearPlanCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.create_five_year_entry(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Added to 5 year plan.")


@router.patch("/five-year/{entry_id}", response_model=APIResponse)
async def update_five_year_entry(
    entry_id: str,
    data: FiveYearPlanUpdate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.update_five_year_entry(
        entry_id, current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Updated.")


# ─── Promises ──────────────────────────────────────────────────────────────

@router.get("/promises", response_model=APIResponse)
async def get_promises(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.get_promises(current_user["relationship_id"])
    return APIResponse.ok(data=result)


@router.post("/promises", response_model=APIResponse, status_code=201)
async def create_promise(
    data: PromiseCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.create_promise(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Promise added.")


@router.post("/promises/{promise_id}/fulfill", response_model=APIResponse)
async def fulfill_promise(
    promise_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.fulfill_promise(
        current_user["id"], promise_id, current_user["relationship_id"]
    )
    return APIResponse.ok(data=result, message="Promise fulfilled.")


# ─── Future Letters ────────────────────────────────────────────────────────

@router.get("/letters", response_model=APIResponse)
async def get_letters(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.get_letters(
        current_user["id"], current_user["relationship_id"]
    )
    return APIResponse.ok(data=result)


@router.post("/letters", response_model=APIResponse, status_code=201)
async def create_letter(
    data: FutureLetterCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.create_letter(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Letter sealed.")


@router.delete("/letters/{letter_id}", response_model=APIResponse)
async def delete_letter(
    letter_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    future_plans_service.delete_letter(current_user["id"], letter_id)
    return APIResponse.ok(message="Letter deleted.")


# ─── Future Milestones ─────────────────────────────────────────────────────

@router.get("/milestones", response_model=APIResponse)
async def get_milestones(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.get_milestones(current_user["relationship_id"])
    return APIResponse.ok(data=result)


@router.post("/milestones", response_model=APIResponse, status_code=201)
async def create_milestone(
    data: FutureMilestoneCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.create_milestone(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Milestone added.")


@router.post("/milestones/{milestone_id}/complete", response_model=APIResponse)
async def complete_milestone(
    milestone_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.complete_milestone(
        current_user["id"], milestone_id, current_user["relationship_id"]
    )
    return APIResponse.ok(data=result, message="Milestone completed!")


@router.patch("/milestones/{milestone_id}/status", response_model=APIResponse)
async def update_milestone_status(
    milestone_id: str,
    status: str = Query(...),
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.update_milestone_status(
        milestone_id, current_user["relationship_id"], status
    )
    return APIResponse.ok(data=result, message="Status updated.")


# ─── Plan By ID (kept last so sub-routes match first) ──────────────────────

@router.get("/{plan_id}", response_model=APIResponse)
async def get_plan(
    plan_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.get_plan(plan_id, current_user["relationship_id"])
    return APIResponse.ok(data=result)


@router.patch("/{plan_id}", response_model=APIResponse)
async def update_plan(
    plan_id: str,
    data: FuturePlanUpdate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = future_plans_service.update_plan(
        current_user["id"], plan_id, current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Plan updated.")


@router.delete("/{plan_id}", response_model=APIResponse)
async def delete_plan(
    plan_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    future_plans_service.delete_plan(plan_id, current_user["relationship_id"])
    return APIResponse.ok(message="Plan deleted.")
