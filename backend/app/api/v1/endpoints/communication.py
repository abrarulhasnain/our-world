from fastapi import APIRouter, Depends, Query
from typing import Optional
from app.core.dependencies import get_current_user_with_relationship
from app.schemas.communication import (
    IssueCreate, IssueRespond, MisunderstandingCreate,
    PerspectiveSubmit, MisunderstandingResolve, CheckinCreate,
    AppreciationCreate, ApologyCreate, EmotionalDraftCreate,
    MoodLog, TalkRequestCreate, LoveLetterCreate
)
from app.models.common import APIResponse
from app.services.communication_service import communication_service

router = APIRouter(prefix="/communication", tags=["communication"])

# ─── Something Bothered Me ─────────────────────────────────────────────────

@router.post("/issues", response_model=APIResponse, status_code=201)
async def create_issue(
    data: IssueCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.create_issue(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Issue saved privately.")


@router.get("/issues", response_model=APIResponse)
async def get_issues(
    status: Optional[str] = None,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.get_issues(
        current_user["id"], current_user["relationship_id"], status
    )
    return APIResponse.ok(data=result)


@router.post("/issues/{issue_id}/share", response_model=APIResponse)
async def share_issue(
    issue_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.share_issue(current_user["id"], issue_id)
    return APIResponse.ok(data=result, message="Issue shared with partner.")


@router.post("/issues/{issue_id}/respond", response_model=APIResponse)
async def respond_to_issue(
    issue_id: str,
    data: IssueRespond,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.respond_to_issue(current_user["id"], issue_id, data)
    return APIResponse.ok(data=result, message="Response added.")


@router.post("/issues/{issue_id}/resolve", response_model=APIResponse)
async def resolve_issue(
    issue_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.resolve_issue(current_user["id"], issue_id)
    return APIResponse.ok(data=result, message="Issue resolved.")


# ─── Misunderstanding Resolver ─────────────────────────────────────────────

@router.post("/misunderstandings", response_model=APIResponse, status_code=201)
async def create_misunderstanding(
    data: MisunderstandingCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.create_misunderstanding(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Misunderstanding created.")


@router.get("/misunderstandings", response_model=APIResponse)
async def get_misunderstandings(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.get_misunderstandings(current_user["relationship_id"])
    return APIResponse.ok(data=result)


@router.post("/misunderstandings/{mis_id}/perspective", response_model=APIResponse)
async def submit_perspective(
    mis_id: str,
    data: PerspectiveSubmit,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.submit_perspective(current_user["id"], mis_id, data)
    return APIResponse.ok(data=result, message="Perspective submitted.")


@router.post("/misunderstandings/{mis_id}/reveal", response_model=APIResponse)
async def reveal_perspectives(
    mis_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.reveal_perspectives(current_user["id"], mis_id)
    return APIResponse.ok(data=result, message="Perspectives revealed.")


@router.post("/misunderstandings/{mis_id}/resolve", response_model=APIResponse)
async def resolve_misunderstanding(
    mis_id: str,
    data: MisunderstandingResolve,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.resolve_misunderstanding(current_user["id"], mis_id, data)
    return APIResponse.ok(data=result, message="Resolved.")


# ─── Check-ins ─────────────────────────────────────────────────────────────

@router.post("/checkins", response_model=APIResponse, status_code=201)
async def create_checkin(
    data: CheckinCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.create_checkin(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Check-in saved.")


@router.get("/checkins", response_model=APIResponse)
async def get_checkins(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.get_checkins(
        current_user["relationship_id"]
    )
    return APIResponse.ok(data=result)


# ─── Appreciations ─────────────────────────────────────────────────────────

@router.post("/appreciations", response_model=APIResponse, status_code=201)
async def create_appreciation(
    data: AppreciationCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.create_appreciation(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Appreciation sent.")


@router.get("/appreciations", response_model=APIResponse)
async def get_appreciations(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.get_appreciations(
        current_user["relationship_id"], current_user["id"]
    )
    return APIResponse.ok(data=result)


# ─── Apology Builder ───────────────────────────────────────────────────────

@router.post("/apologies", response_model=APIResponse, status_code=201)
async def create_apology(
    data: ApologyCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.create_apology(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Apology draft saved.")


@router.post("/apologies/{apology_id}/send", response_model=APIResponse)
async def send_apology(
    apology_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.send_apology(current_user["id"], apology_id)
    return APIResponse.ok(data=result, message="Apology sent.")


@router.get("/apologies", response_model=APIResponse)
async def get_apologies(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.get_apologies(
        current_user["relationship_id"], current_user["id"]
    )
    return APIResponse.ok(data=result)


# ─── Invisible Mode ────────────────────────────────────────────────────────

@router.post("/drafts", response_model=APIResponse, status_code=201)
async def create_draft(
    data: EmotionalDraftCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.create_draft(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Draft saved. Check back in 24 hours.")


@router.get("/drafts", response_model=APIResponse)
async def get_drafts(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.get_my_drafts(
        current_user["id"], current_user["relationship_id"]
    )
    return APIResponse.ok(data=result)


@router.post("/drafts/{draft_id}/share", response_model=APIResponse)
async def share_draft(
    draft_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.share_draft(current_user["id"], draft_id)
    return APIResponse.ok(data=result, message="Draft shared with partner.")


@router.delete("/drafts/{draft_id}", response_model=APIResponse)
async def delete_draft(
    draft_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    communication_service.delete_draft(current_user["id"], draft_id)
    return APIResponse.ok(message="Draft deleted.")


# ─── Mood Check ────────────────────────────────────────────────────────────

@router.post("/mood", response_model=APIResponse)
async def log_mood(
    data: MoodLog,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.log_mood(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Mood logged.")


@router.get("/mood/current", response_model=APIResponse)
async def get_current_moods(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.get_current_moods(current_user["relationship_id"])
    return APIResponse.ok(data=result)


@router.get("/mood/history", response_model=APIResponse)
async def get_mood_history(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.get_mood_history(
        current_user["id"], current_user["relationship_id"]
    )
    return APIResponse.ok(data=result)


# ─── Let's Talk ────────────────────────────────────────────────────────────

@router.post("/talk", response_model=APIResponse, status_code=201)
async def create_talk_request(
    data: TalkRequestCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.create_talk_request(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Talk request sent.")


@router.get("/talk", response_model=APIResponse)
async def get_talk_requests(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.get_talk_requests(current_user["relationship_id"])
    return APIResponse.ok(data=result)


@router.post("/talk/{talk_id}/acknowledge", response_model=APIResponse)
async def acknowledge_talk(
    talk_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.acknowledge_talk(current_user["id"], talk_id)
    return APIResponse.ok(data=result, message="Acknowledged.")


@router.post("/talk/{talk_id}/resolve", response_model=APIResponse)
async def resolve_talk(
    talk_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.resolve_talk(current_user["id"], talk_id)
    return APIResponse.ok(data=result, message="Marked as discussed.")


# ─── Love Letters ──────────────────────────────────────────────────────────

@router.post("/letters", response_model=APIResponse, status_code=201)
async def create_letter(
    data: LoveLetterCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.create_letter(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Letter saved.")


@router.post("/letters/{letter_id}/send", response_model=APIResponse)
async def send_letter(
    letter_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.send_letter(current_user["id"], letter_id)
    return APIResponse.ok(data=result, message="Letter sent.")


@router.get("/letters", response_model=APIResponse)
async def get_letters(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = communication_service.get_letters(
        current_user["id"], current_user["relationship_id"]
    )
    return APIResponse.ok(data=result)


@router.delete("/letters/{letter_id}", response_model=APIResponse)
async def delete_letter(
    letter_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    communication_service.delete_letter(current_user["id"], letter_id)
    return APIResponse.ok(message="Letter deleted.")
