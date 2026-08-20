from fastapi import APIRouter, Depends, Query
from typing import Optional
from app.core.dependencies import get_current_user_with_relationship
from app.schemas.calendar import (
    CalendarEventCreate, CalendarEventUpdate,
    ImportantDateCreate, CountdownCreate, TogetherSinceUpdate
)
from app.models.common import APIResponse
from app.services.calendar_service import calendar_service

router = APIRouter(prefix="/calendar", tags=["calendar"])


# ─── Calendar Events ───────────────────────────────────────────────────────

@router.post("/events", response_model=APIResponse, status_code=201)
async def create_event(
    data: CalendarEventCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = calendar_service.create_event(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Event created.")


@router.get("/events", response_model=APIResponse)
async def get_events(
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    category: Optional[str] = None,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = calendar_service.get_events(
        current_user["relationship_id"], date_from, date_to, category
    )
    return APIResponse.ok(data=result)


@router.get("/events/{event_id}", response_model=APIResponse)
async def get_event(
    event_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = calendar_service.get_event(event_id, current_user["relationship_id"])
    return APIResponse.ok(data=result)


@router.patch("/events/{event_id}", response_model=APIResponse)
async def update_event(
    event_id: str,
    data: CalendarEventUpdate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = calendar_service.update_event(
        event_id, current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Event updated.")


@router.delete("/events/{event_id}", response_model=APIResponse)
async def delete_event(
    event_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    calendar_service.delete_event(event_id, current_user["relationship_id"])
    return APIResponse.ok(message="Event deleted.")


# ─── Important Dates ───────────────────────────────────────────────────────

@router.post("/important-dates", response_model=APIResponse, status_code=201)
async def create_important_date(
    data: ImportantDateCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = calendar_service.create_important_date(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Important date saved.")


@router.get("/important-dates", response_model=APIResponse)
async def get_important_dates(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = calendar_service.get_important_dates(current_user["relationship_id"])
    return APIResponse.ok(data=result)


@router.delete("/important-dates/{date_id}", response_model=APIResponse)
async def delete_important_date(
    date_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    calendar_service.delete_important_date(date_id, current_user["relationship_id"])
    return APIResponse.ok(message="Date deleted.")


# ─── Countdowns ────────────────────────────────────────────────────────────

@router.post("/countdowns", response_model=APIResponse, status_code=201)
async def create_countdown(
    data: CountdownCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = calendar_service.create_countdown(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Countdown created.")


@router.get("/countdowns", response_model=APIResponse)
async def get_countdowns(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = calendar_service.get_countdowns(current_user["relationship_id"])
    return APIResponse.ok(data=result)


@router.delete("/countdowns/{countdown_id}", response_model=APIResponse)
async def delete_countdown(
    countdown_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    calendar_service.delete_countdown(countdown_id, current_user["relationship_id"])
    return APIResponse.ok(message="Countdown deleted.")


# ─── Time Tracker ──────────────────────────────────────────────────────────

@router.get("/time-together", response_model=APIResponse)
async def get_time_together(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = calendar_service.get_time_together(current_user["relationship_id"])
    return APIResponse.ok(data=result)


@router.patch("/time-together", response_model=APIResponse)
async def set_together_since(
    data: TogetherSinceUpdate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = calendar_service.set_together_since(
        current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Together since date saved.")


# ─── Our Month View ────────────────────────────────────────────────────────

@router.get("/month", response_model=APIResponse)
async def get_month_view(
    year: int = Query(...),
    month: int = Query(..., ge=1, le=12),
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = calendar_service.get_month_view(
        current_user["relationship_id"], year, month
    )
    return APIResponse.ok(data=result)


# ─── On This Day ───────────────────────────────────────────────────────────

@router.get("/on-this-day", response_model=APIResponse)
async def get_on_this_day(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = calendar_service.get_on_this_day(current_user["relationship_id"])
    return APIResponse.ok(data=result)


# ─── Year in Review ────────────────────────────────────────────────────────

@router.get("/year-review", response_model=APIResponse)
async def get_year_review(
    year: int = Query(...),
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = calendar_service.get_year_review(
        current_user["relationship_id"], year
    )
    return APIResponse.ok(data=result)
