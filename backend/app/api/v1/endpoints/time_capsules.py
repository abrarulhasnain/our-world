from fastapi import APIRouter, Depends
from app.core.dependencies import get_current_user_with_relationship
from app.schemas.time_capsules import (
    TimeCapsuleCreate, TimeCapsuleItemCreate,
    MirrorMessageCreate,
    UnsentLetterCreate, UnsentLetterUpdate,
    PastLetterCreate, PastLetterUpdate,
    QAQuestionCreate, QAAnswerCreate,
    TriviaQuestionCreate, TriviaAttemptCreate,
    RelationshipSeasonCreate, RelationshipSeasonUpdate,
    ChallengeCreate, ChallengeCompleteCreate,
)
from app.services import time_capsules as svc
from app.models.common import APIResponse

router = APIRouter()


# ─── Time Capsules ───

@router.post("/time-capsules", response_model=APIResponse)
def create_capsule(data: TimeCapsuleCreate, current_user=Depends(get_current_user_with_relationship)):
    return svc.create_time_capsule(current_user["relationship_id"], current_user["id"], data.model_dump())

@router.get("/time-capsules", response_model=APIResponse)
def list_capsules(current_user=Depends(get_current_user_with_relationship)):
    return svc.get_time_capsules(current_user["relationship_id"])

@router.get("/time-capsules/{capsule_id}", response_model=APIResponse)
def get_capsule(capsule_id: str, current_user=Depends(get_current_user_with_relationship)):
    return svc.get_time_capsule(capsule_id, current_user["relationship_id"], current_user["id"])

@router.post("/time-capsules/{capsule_id}/items", response_model=APIResponse)
def add_item(capsule_id: str, data: TimeCapsuleItemCreate, current_user=Depends(get_current_user_with_relationship)):
    return svc.add_capsule_item(capsule_id, current_user["relationship_id"], current_user["id"], data.model_dump())

@router.delete("/time-capsules/{capsule_id}", response_model=APIResponse)
def delete_capsule(capsule_id: str, current_user=Depends(get_current_user_with_relationship)):
    return svc.delete_time_capsule(capsule_id, current_user["relationship_id"], current_user["id"])


# ─── Mirror Messages ───

@router.post("/mirror-messages", response_model=APIResponse)
def create_mirror(data: MirrorMessageCreate, current_user=Depends(get_current_user_with_relationship)):
    return svc.create_mirror_message(current_user["relationship_id"], current_user["id"], data.model_dump())

@router.get("/mirror-messages", response_model=APIResponse)
def list_mirrors(current_user=Depends(get_current_user_with_relationship)):
    return svc.get_mirror_messages(current_user["relationship_id"], current_user["id"])

@router.delete("/mirror-messages/{msg_id}", response_model=APIResponse)
def delete_mirror(msg_id: str, current_user=Depends(get_current_user_with_relationship)):
    return svc.delete_mirror_message(msg_id, current_user["relationship_id"], current_user["id"])


# ─── Unsent Letters ───

@router.post("/unsent-letters", response_model=APIResponse)
def create_unsent(data: UnsentLetterCreate, current_user=Depends(get_current_user_with_relationship)):
    return svc.create_unsent_letter(current_user["relationship_id"], current_user["id"], data.model_dump())

@router.get("/unsent-letters", response_model=APIResponse)
def list_unsent(current_user=Depends(get_current_user_with_relationship)):
    return svc.get_unsent_letters(current_user["relationship_id"], current_user["id"])

@router.patch("/unsent-letters/{letter_id}", response_model=APIResponse)
def update_unsent(letter_id: str, data: UnsentLetterUpdate, current_user=Depends(get_current_user_with_relationship)):
    return svc.update_unsent_letter(letter_id, current_user["relationship_id"], current_user["id"], data.model_dump())

@router.delete("/unsent-letters/{letter_id}", response_model=APIResponse)
def delete_unsent(letter_id: str, current_user=Depends(get_current_user_with_relationship)):
    return svc.delete_unsent_letter(letter_id, current_user["relationship_id"], current_user["id"])


# ─── Past Letters ───

@router.post("/past-letters", response_model=APIResponse)
def create_past(data: PastLetterCreate, current_user=Depends(get_current_user_with_relationship)):
    return svc.create_past_letter(current_user["relationship_id"], current_user["id"], data.model_dump())

@router.get("/past-letters", response_model=APIResponse)
def list_past(current_user=Depends(get_current_user_with_relationship)):
    return svc.get_past_letters(current_user["relationship_id"], current_user["id"])

@router.patch("/past-letters/{letter_id}", response_model=APIResponse)
def update_past(letter_id: str, data: PastLetterUpdate, current_user=Depends(get_current_user_with_relationship)):
    return svc.update_past_letter(letter_id, current_user["relationship_id"], current_user["id"], data.model_dump())

@router.delete("/past-letters/{letter_id}", response_model=APIResponse)
def delete_past(letter_id: str, current_user=Depends(get_current_user_with_relationship)):
    return svc.delete_past_letter(letter_id, current_user["relationship_id"], current_user["id"])


# ─── Q&A ───

@router.post("/qa/questions", response_model=APIResponse)
def create_question(data: QAQuestionCreate, current_user=Depends(get_current_user_with_relationship)):
    return svc.create_qa_question(current_user["relationship_id"], current_user["id"], data.model_dump())

@router.get("/qa/questions", response_model=APIResponse)
def list_questions(current_user=Depends(get_current_user_with_relationship)):
    return svc.get_qa_questions(current_user["relationship_id"])

@router.post("/qa/questions/{question_id}/answer", response_model=APIResponse)
def answer_question(question_id: str, data: QAAnswerCreate, current_user=Depends(get_current_user_with_relationship)):
    return svc.submit_qa_answer(question_id, current_user["relationship_id"], current_user["id"], data.answer)

@router.post("/qa/questions/{question_id}/reveal", response_model=APIResponse)
def reveal_answers(question_id: str, current_user=Depends(get_current_user_with_relationship)):
    return svc.reveal_qa_answers(question_id, current_user["relationship_id"], current_user["id"])


# ─── Trivia ───

@router.post("/trivia/questions", response_model=APIResponse)
def create_trivia(data: TriviaQuestionCreate, current_user=Depends(get_current_user_with_relationship)):
    return svc.create_trivia_question(current_user["relationship_id"], data.model_dump())

@router.get("/trivia/random", response_model=APIResponse)
def random_trivia(current_user=Depends(get_current_user_with_relationship)):
    return svc.get_random_trivia(current_user["relationship_id"], current_user["id"])

@router.post("/trivia/questions/{question_id}/answer", response_model=APIResponse)
def answer_trivia(question_id: str, data: TriviaAttemptCreate, current_user=Depends(get_current_user_with_relationship)):
    return svc.submit_trivia_answer(question_id, current_user["relationship_id"], current_user["id"], data.answer)

@router.get("/trivia/score", response_model=APIResponse)
def trivia_score(current_user=Depends(get_current_user_with_relationship)):
    return svc.get_trivia_score(current_user["relationship_id"], current_user["id"])


# ─── Relationship Seasons ───

@router.post("/seasons", response_model=APIResponse)
def create_season(data: RelationshipSeasonCreate, current_user=Depends(get_current_user_with_relationship)):
    return svc.create_season(current_user["relationship_id"], current_user["id"], data.model_dump())

@router.get("/seasons", response_model=APIResponse)
def list_seasons(current_user=Depends(get_current_user_with_relationship)):
    return svc.get_seasons(current_user["relationship_id"])

@router.patch("/seasons/{season_id}", response_model=APIResponse)
def update_season(season_id: str, data: RelationshipSeasonUpdate, current_user=Depends(get_current_user_with_relationship)):
    return svc.update_season(season_id, current_user["relationship_id"], current_user["id"], data.model_dump())

@router.delete("/seasons/{season_id}", response_model=APIResponse)
def delete_season(season_id: str, current_user=Depends(get_current_user_with_relationship)):
    return svc.delete_season(season_id, current_user["relationship_id"], current_user["id"])


# ─── Weekly Challenges ───

@router.post("/challenges", response_model=APIResponse)
def create_challenge(data: ChallengeCreate, current_user=Depends(get_current_user_with_relationship)):
    return svc.create_challenge(current_user["relationship_id"], data.model_dump())

@router.get("/challenges", response_model=APIResponse)
def list_challenges(current_user=Depends(get_current_user_with_relationship)):
    return svc.get_challenges(current_user["relationship_id"])

@router.post("/challenges/{challenge_id}/complete", response_model=APIResponse)
def complete_challenge(challenge_id: str, data: ChallengeCompleteCreate, current_user=Depends(get_current_user_with_relationship)):
    return svc.complete_challenge(challenge_id, current_user["relationship_id"], current_user["id"], data.note)


# ─── Mood Timeline ───

@router.get("/mood-timeline", response_model=APIResponse)
def mood_timeline(year: int = 2026, current_user=Depends(get_current_user_with_relationship)):
    return svc.get_mood_timeline(current_user["relationship_id"], year)
