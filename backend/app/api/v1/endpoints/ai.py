from fastapi import APIRouter, Depends, Query
from typing import Optional
from app.core.dependencies import get_current_user_with_relationship
from app.services.ai import ai_service as svc
from app.models.common import APIResponse
from pydantic import BaseModel

router = APIRouter()


# ─── Request Schemas ───

class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None

class GenerateRequest(BaseModel):
    feature: str
    reference_id: Optional[str] = None
    notes: Optional[str] = None
    budget: Optional[str] = None
    time_available: Optional[str] = None
    letter_type: Optional[str] = "appreciation"
    starter: Optional[str] = None
    year: Optional[int] = None
    month: Optional[int] = None

class PermissionUpdate(BaseModel):
    ai_enabled: Optional[bool] = None
    feature_journal: Optional[bool] = None
    feature_insights: Optional[bool] = None
    feature_conflict_analysis: Optional[bool] = None
    feature_love_language: Optional[bool] = None
    feature_conversation_starters: Optional[bool] = None
    feature_daily_needs: Optional[bool] = None
    feature_daily_questions: Optional[bool] = None
    feature_gift_planner: Optional[bool] = None
    feature_date_planner: Optional[bool] = None
    feature_memory_search: Optional[bool] = None
    feature_letter_writer: Optional[bool] = None
    feature_mood_analyzer: Optional[bool] = None
    feature_anniversary_planner: Optional[bool] = None
    feature_trivia_generator: Optional[bool] = None
    feature_predictions: Optional[bool] = None
    feature_year_review: Optional[bool] = None


# ─── Chat ───

@router.post("/ai/chat", response_model=APIResponse)
def chat(data: ChatRequest, current_user=Depends(get_current_user_with_relationship)):
    return svc.chat_with_assistant(
        current_user["relationship_id"], current_user["id"],
        data.message, data.conversation_id
    )


# ─── Generate (all on-demand features) ───

@router.post("/ai/generate", response_model=APIResponse)
def generate(data: GenerateRequest, current_user=Depends(get_current_user_with_relationship)):
    rid = current_user["relationship_id"]
    uid = current_user["id"]
    feature = data.feature

    if feature == "memory_search":
        return svc.search_memories_ai(rid, uid, data.notes or "")
    elif feature == "journal":
        from datetime import datetime
        now = datetime.now()
        return svc.generate_monthly_journal(rid, uid, data.year or now.year, data.month or now.month)
    elif feature == "conversation_starters":
        return svc.generate_conversation_starters(rid, uid)
    elif feature == "memory_story":
        return svc.generate_memory_story(rid, uid, data.reference_id or "")
    elif feature == "gift_planner":
        return svc.generate_gift_plan(rid, uid, data.budget)
    elif feature == "date_planner":
        return svc.generate_date_plan(rid, uid, data.budget, data.time_available)
    elif feature == "letter_writer":
        return svc.generate_letter(rid, uid, data.letter_type, data.notes or "")
    elif feature == "mood_analyzer":
        return svc.analyze_mood_patterns(rid, uid)
    elif feature == "health_pulse":
        return svc.get_health_pulse(rid, uid)
    elif feature == "anniversary_planner":
        return svc.generate_anniversary_plan(rid, uid)
    elif feature == "trivia_generator":
        return svc.generate_trivia_questions(rid, uid)
    elif feature == "challenge_generator":
        return svc.generate_challenges(rid, uid)
    elif feature == "our_story":
        return svc.continue_our_story(rid, uid, data.starter or "Once upon a time,")
    elif feature == "nickname_generator":
        return svc.generate_nicknames(rid, uid)
    elif feature == "this_time_last_year":
        return svc.this_time_last_year(rid, uid)
    elif feature == "predictions":
        return svc.generate_predictions(rid, uid)
    elif feature == "what_we_overcame":
        return svc.what_we_overcame(rid, uid)
    elif feature == "conflict_analysis":
        return svc.detect_conflict_patterns(rid, uid)
    elif feature == "love_language":
        return svc.analyze_love_language(rid, uid)
    elif feature == "year_review":
        from datetime import datetime
        return svc.generate_year_review(rid, uid, data.year or datetime.now().year)
    elif feature == "daily_question_insights":
        return svc.analyze_daily_answers(rid, uid)
    else:
        return APIResponse(success=False, message=f"Unknown feature: {feature}")


# ─── Saved Content ───

@router.get("/ai/content", response_model=APIResponse)
def get_content(content_type: Optional[str] = Query(None),
                current_user=Depends(get_current_user_with_relationship)):
    return svc.get_saved_content(current_user["relationship_id"], content_type)


# ─── Insights ───

@router.get("/ai/insights", response_model=APIResponse)
def get_insights(current_user=Depends(get_current_user_with_relationship)):
    return svc.get_insights(current_user["relationship_id"])

@router.post("/ai/insights/{insight_id}/dismiss", response_model=APIResponse)
def dismiss(insight_id: str, current_user=Depends(get_current_user_with_relationship)):
    return svc.dismiss_insight(insight_id, current_user["relationship_id"])


# ─── Permissions ───

@router.get("/ai/permissions", response_model=APIResponse)
def get_permissions(current_user=Depends(get_current_user_with_relationship)):
    return svc.get_ai_permissions(current_user["relationship_id"], current_user["id"])

@router.patch("/ai/permissions", response_model=APIResponse)
def update_permissions(data: PermissionUpdate,
                        current_user=Depends(get_current_user_with_relationship)):
    updates = {k: v for k, v in data.model_dump().items() if v is not None}
    return svc.update_ai_permissions(current_user["relationship_id"], current_user["id"], updates)


# ─── Conversations ───

@router.get("/ai/conversations", response_model=APIResponse)
def get_conversations(current_user=Depends(get_current_user_with_relationship)):
    return svc.get_conversations(current_user["relationship_id"], current_user["id"])

@router.get("/ai/conversations/{conversation_id}", response_model=APIResponse)
def get_messages(conversation_id: str, current_user=Depends(get_current_user_with_relationship)):
    return svc.get_conversation_messages(conversation_id, current_user["relationship_id"], current_user["id"])

@router.delete("/ai/conversations/{conversation_id}", response_model=APIResponse)
def delete_conversation(conversation_id: str, current_user=Depends(get_current_user_with_relationship)):
    return svc.delete_conversation(conversation_id, current_user["id"])
