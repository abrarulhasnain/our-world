from datetime import datetime, timezone, date
from uuid import UUID
from app.db.client import supabase_admin
from app.models.common import APIResponse


def _now_utc():
    return datetime.now(timezone.utc).isoformat()


def _to_str(val):
    """Convert datetime or date to ISO string for Supabase."""
    if val is None:
        return None
    if isinstance(val, (datetime, date)):
        return val.isoformat()
    return val


# ─────────────────────────────────────────
# TIME CAPSULES
# ─────────────────────────────────────────

def create_time_capsule(relationship_id: str, user_id: str, data: dict) -> APIResponse:
    payload = {
        "relationship_id": relationship_id,
        "created_by": user_id,
        "title": data["title"],
        "description": data.get("description"),
        "unlock_at": _to_str(data["unlock_at"]),
        "status": "sealed",
    }
    result = supabase_admin.table("time_capsules").insert(payload).execute()
    if not result.data:
        return APIResponse(success=False, message="Failed to create time capsule")

    _award_xp(relationship_id, user_id, 10, "time_capsule_create", result.data[0]["id"])
    return APIResponse(success=True, data=result.data[0])


def get_time_capsules(relationship_id: str) -> APIResponse:
    result = supabase_admin.table("time_capsules") \
        .select("*, time_capsule_items(*)") \
        .eq("relationship_id", relationship_id) \
        .order("unlock_at", desc=False) \
        .execute()
    return APIResponse(success=True, data=result.data or [])


def get_time_capsule(capsule_id: str, relationship_id: str, user_id: str) -> APIResponse:
    try:
        result = supabase_admin.table("time_capsules") \
            .select("*") \
            .eq("id", capsule_id) \
            .eq("relationship_id", relationship_id) \
            .maybe_single() \
            .execute()
        capsule = result.data if result else None
    except Exception:
        capsule = None

    if not capsule:
        return APIResponse(success=False, message="Time capsule not found")

    now = datetime.now(timezone.utc)
    unlock_at = datetime.fromisoformat(capsule["unlock_at"].replace("Z", "+00:00"))

    if now >= unlock_at and capsule["status"] == "sealed":
        supabase_admin.table("time_capsules") \
            .update({"status": "unlocked"}) \
            .eq("id", capsule_id) \
            .execute()
        capsule["status"] = "unlocked"

    if capsule["status"] == "unlocked":
        items = supabase_admin.table("time_capsule_items") \
            .select("*") \
            .eq("capsule_id", capsule_id) \
            .execute()
        capsule["items"] = items.data or []
    else:
        items = supabase_admin.table("time_capsule_items") \
            .select("*") \
            .eq("capsule_id", capsule_id) \
            .eq("created_by", user_id) \
            .execute()
        capsule["items"] = items.data or []
        capsule["sealed_preview"] = True

    return APIResponse(success=True, data=capsule)


def add_capsule_item(capsule_id: str, relationship_id: str, user_id: str, data: dict) -> APIResponse:
    try:
        result = supabase_admin.table("time_capsules") \
            .select("*") \
            .eq("id", capsule_id) \
            .eq("relationship_id", relationship_id) \
            .maybe_single() \
            .execute()
        capsule = result.data if result else None
    except Exception:
        capsule = None

    if not capsule:
        return APIResponse(success=False, message="Time capsule not found")
    if capsule["status"] == "unlocked":
        return APIResponse(success=False, message="Cannot add items to an unlocked capsule")

    payload = {
        "capsule_id": capsule_id,
        "created_by": user_id,
        "content_type": data["content_type"],
        "text_content": data.get("text_content"),
        "media_id": str(data["media_id"]) if data.get("media_id") else None,
    }
    result = supabase_admin.table("time_capsule_items").insert(payload).execute()
    if not result.data:
        return APIResponse(success=False, message="Failed to add item")

    _award_xp(relationship_id, user_id, 5, "capsule_item_add", result.data[0]["id"])
    return APIResponse(success=True, data=result.data[0])


def delete_time_capsule(capsule_id: str, relationship_id: str, user_id: str) -> APIResponse:
    try:
        result = supabase_admin.table("time_capsules") \
            .select("id, created_by") \
            .eq("id", capsule_id) \
            .eq("relationship_id", relationship_id) \
            .maybe_single() \
            .execute()
        capsule = result.data if result else None
    except Exception:
        capsule = None

    if not capsule:
        return APIResponse(success=False, message="Time capsule not found")
    if capsule["created_by"] != user_id:
        return APIResponse(success=False, message="Only the creator can delete this capsule")

    supabase_admin.table("time_capsules").delete().eq("id", capsule_id).execute()
    return APIResponse(success=True, message="Time capsule deleted")


# ─────────────────────────────────────────
# MIRROR MESSAGES
# ─────────────────────────────────────────

def create_mirror_message(relationship_id: str, user_id: str, data: dict) -> APIResponse:
    payload = {
        "relationship_id": relationship_id,
        "created_by": user_id,
        "title": data["title"],
        "content": data["content"],
        "unlock_at": _to_str(data["unlock_at"]),
    }
    result = supabase_admin.table("mirror_messages").insert(payload).execute()
    if not result.data:
        return APIResponse(success=False, message="Failed to create mirror message")

    _award_xp(relationship_id, user_id, 8, "mirror_message_create", result.data[0]["id"])
    return APIResponse(success=True, data=result.data[0])


def get_mirror_messages(relationship_id: str, user_id: str) -> APIResponse:
    result = supabase_admin.table("mirror_messages") \
        .select("*") \
        .eq("relationship_id", relationship_id) \
        .eq("created_by", user_id) \
        .order("unlock_at", desc=False) \
        .execute()

    messages = result.data or []

    now = datetime.now(timezone.utc)
    for msg in messages:
        unlock_at = datetime.fromisoformat(msg["unlock_at"].replace("Z", "+00:00"))
        if now >= unlock_at and not msg.get("opened_at"):
            supabase_admin.table("mirror_messages") \
                .update({"opened_at": _now_utc()}) \
                .eq("id", msg["id"]) \
                .execute()
            msg["opened_at"] = _now_utc()

    return APIResponse(success=True, data=messages)


def delete_mirror_message(msg_id: str, relationship_id: str, user_id: str) -> APIResponse:
    try:
        result = supabase_admin.table("mirror_messages") \
            .select("id, created_by") \
            .eq("id", msg_id) \
            .eq("relationship_id", relationship_id) \
            .maybe_single() \
            .execute()
        msg = result.data if result else None
    except Exception:
        msg = None

    if not msg:
        return APIResponse(success=False, message="Mirror message not found")
    if msg["created_by"] != user_id:
        return APIResponse(success=False, message="Not authorized")

    supabase_admin.table("mirror_messages").delete().eq("id", msg_id).execute()
    return APIResponse(success=True, message="Mirror message deleted")


# ─────────────────────────────────────────
# UNSENT LETTERS
# ─────────────────────────────────────────

def create_unsent_letter(relationship_id: str, user_id: str, data: dict) -> APIResponse:
    payload = {
        "relationship_id": relationship_id,
        "created_by": user_id,
        "title": data["title"],
        "content": data["content"],
        "to_partner": data.get("to_partner", False),
        "reveal_at": _to_str(data.get("reveal_at")),
    }
    result = supabase_admin.table("unsent_letters").insert(payload).execute()
    if not result.data:
        return APIResponse(success=False, message="Failed to create letter")

    _award_xp(relationship_id, user_id, 6, "unsent_letter_create", result.data[0]["id"])
    return APIResponse(success=True, data=result.data[0])


def get_unsent_letters(relationship_id: str, user_id: str) -> APIResponse:
    now = datetime.now(timezone.utc)

    own = supabase_admin.table("unsent_letters") \
        .select("*") \
        .eq("relationship_id", relationship_id) \
        .eq("created_by", user_id) \
        .order("created_at", desc=True) \
        .execute()

    revealed = supabase_admin.table("unsent_letters") \
        .select("*") \
        .eq("relationship_id", relationship_id) \
        .neq("created_by", user_id) \
        .eq("to_partner", True) \
        .lte("reveal_at", now.isoformat()) \
        .order("created_at", desc=True) \
        .execute()

    return APIResponse(success=True, data={
        "my_letters": own.data or [],
        "received_letters": revealed.data or [],
    })


def update_unsent_letter(letter_id: str, relationship_id: str, user_id: str, data: dict) -> APIResponse:
    try:
        result = supabase_admin.table("unsent_letters") \
            .select("id, created_by") \
            .eq("id", letter_id) \
            .eq("relationship_id", relationship_id) \
            .maybe_single() \
            .execute()
        letter = result.data if result else None
    except Exception:
        letter = None

    if not letter:
        return APIResponse(success=False, message="Letter not found")
    if letter["created_by"] != user_id:
        return APIResponse(success=False, message="Not authorized")

    update_payload = {k: _to_str(v) for k, v in data.items() if v is not None}
    update_payload["updated_at"] = _now_utc()

    result = supabase_admin.table("unsent_letters") \
        .update(update_payload) \
        .eq("id", letter_id) \
        .execute()
    return APIResponse(success=True, data=result.data[0] if result.data else {})


def delete_unsent_letter(letter_id: str, relationship_id: str, user_id: str) -> APIResponse:
    try:
        result = supabase_admin.table("unsent_letters") \
            .select("id, created_by") \
            .eq("id", letter_id) \
            .eq("relationship_id", relationship_id) \
            .maybe_single() \
            .execute()
        letter = result.data if result else None
    except Exception:
        letter = None

    if not letter:
        return APIResponse(success=False, message="Letter not found")
    if letter["created_by"] != user_id:
        return APIResponse(success=False, message="Not authorized")

    supabase_admin.table("unsent_letters").delete().eq("id", letter_id).execute()
    return APIResponse(success=True, message="Letter deleted")


# ─────────────────────────────────────────
# PAST LETTERS
# ─────────────────────────────────────────

def create_past_letter(relationship_id: str, user_id: str, data: dict) -> APIResponse:
    payload = {
        "relationship_id": relationship_id,
        "created_by": user_id,
        "title": data["title"],
        "content": data["content"],
        "reflecting_from": _to_str(data["reflecting_from"]),
        "shared_with_partner": data.get("shared_with_partner", False),
    }
    result = supabase_admin.table("past_letters").insert(payload).execute()
    if not result.data:
        return APIResponse(success=False, message="Failed to create past letter")

    _award_xp(relationship_id, user_id, 6, "past_letter_create", result.data[0]["id"])
    return APIResponse(success=True, data=result.data[0])


def get_past_letters(relationship_id: str, user_id: str) -> APIResponse:
    own = supabase_admin.table("past_letters") \
        .select("*") \
        .eq("relationship_id", relationship_id) \
        .eq("created_by", user_id) \
        .order("reflecting_from", desc=True) \
        .execute()

    shared = supabase_admin.table("past_letters") \
        .select("*") \
        .eq("relationship_id", relationship_id) \
        .neq("created_by", user_id) \
        .eq("shared_with_partner", True) \
        .order("reflecting_from", desc=True) \
        .execute()

    return APIResponse(success=True, data={
        "my_letters": own.data or [],
        "partner_letters": shared.data or [],
    })


def update_past_letter(letter_id: str, relationship_id: str, user_id: str, data: dict) -> APIResponse:
    try:
        result = supabase_admin.table("past_letters") \
            .select("id, created_by") \
            .eq("id", letter_id) \
            .eq("relationship_id", relationship_id) \
            .maybe_single() \
            .execute()
        letter = result.data if result else None
    except Exception:
        letter = None

    if not letter:
        return APIResponse(success=False, message="Letter not found")
    if letter["created_by"] != user_id:
        return APIResponse(success=False, message="Not authorized")

    update_payload = {k: _to_str(v) for k, v in data.items() if v is not None}
    update_payload["updated_at"] = _now_utc()

    result = supabase_admin.table("past_letters") \
        .update(update_payload) \
        .eq("id", letter_id) \
        .execute()
    return APIResponse(success=True, data=result.data[0] if result.data else {})


def delete_past_letter(letter_id: str, relationship_id: str, user_id: str) -> APIResponse:
    try:
        result = supabase_admin.table("past_letters") \
            .select("id, created_by") \
            .eq("id", letter_id) \
            .eq("relationship_id", relationship_id) \
            .maybe_single() \
            .execute()
        letter = result.data if result else None
    except Exception:
        letter = None

    if not letter:
        return APIResponse(success=False, message="Letter not found")
    if letter["created_by"] != user_id:
        return APIResponse(success=False, message="Not authorized")

    supabase_admin.table("past_letters").delete().eq("id", letter_id).execute()
    return APIResponse(success=True, message="Letter deleted")


# ─────────────────────────────────────────
# Q&A
# ─────────────────────────────────────────

def create_qa_question(relationship_id: str, user_id: str, data: dict) -> APIResponse:
    payload = {
        "relationship_id": relationship_id,
        "created_by": user_id,
        "question": data["question"],
        "source": data.get("source", "custom"),
    }
    result = supabase_admin.table("qa_questions").insert(payload).execute()
    if not result.data:
        return APIResponse(success=False, message="Failed to create question")
    return APIResponse(success=True, data=result.data[0])


def get_qa_questions(relationship_id: str) -> APIResponse:
    result = supabase_admin.table("qa_questions") \
        .select("*") \
        .eq("relationship_id", relationship_id) \
        .order("created_at", desc=True) \
        .execute()
    return APIResponse(success=True, data=result.data or [])


def submit_qa_answer(question_id: str, relationship_id: str, user_id: str, answer: str) -> APIResponse:
    try:
        q = supabase_admin.table("qa_questions") \
            .select("id, both_answered") \
            .eq("id", question_id) \
            .eq("relationship_id", relationship_id) \
            .maybe_single() \
            .execute()
        question = q.data if q else None
    except Exception:
        question = None

    if not question:
        return APIResponse(success=False, message="Question not found")
    if question["both_answered"]:
        return APIResponse(success=False, message="Both have already answered — reveal to see answers")

    result = supabase_admin.table("qa_answers").upsert({
        "question_id": question_id,
        "user_id": user_id,
        "answer": answer,
    }, on_conflict="question_id,user_id").execute()

    answers = supabase_admin.table("qa_answers") \
        .select("id") \
        .eq("question_id", question_id) \
        .execute()

    if len(answers.data or []) >= 2:
        supabase_admin.table("qa_questions") \
            .update({"both_answered": True}) \
            .eq("id", question_id) \
            .execute()

    _award_xp(relationship_id, user_id, 5, "qa_answer", question_id)
    return APIResponse(success=True, data=result.data[0] if result.data else {})


def reveal_qa_answers(question_id: str, relationship_id: str, user_id: str) -> APIResponse:
    try:
        q = supabase_admin.table("qa_questions") \
            .select("*") \
            .eq("id", question_id) \
            .eq("relationship_id", relationship_id) \
            .maybe_single() \
            .execute()
        question = q.data if q else None
    except Exception:
        question = None

    if not question:
        return APIResponse(success=False, message="Question not found")
    if not question["both_answered"]:
        return APIResponse(success=False, message="Both partners must answer before revealing")

    if not question.get("revealed_at"):
        supabase_admin.table("qa_questions") \
            .update({"revealed_at": _now_utc()}) \
            .eq("id", question_id) \
            .execute()
        _award_xp(relationship_id, user_id, 3, "qa_reveal", question_id)

    answers = supabase_admin.table("qa_answers") \
        .select("*") \
        .eq("question_id", question_id) \
        .execute()

    return APIResponse(success=True, data={
        "question": question,
        "answers": answers.data or [],
    })


# ─────────────────────────────────────────
# TRIVIA
# ─────────────────────────────────────────

def create_trivia_question(relationship_id: str, data: dict) -> APIResponse:
    payload = {
        "relationship_id": relationship_id,
        "question": data["question"],
        "correct_answer": data["correct_answer"],
        "source_entity": data.get("source_entity"),
        "source_id": str(data["source_id"]) if data.get("source_id") else None,
    }
    result = supabase_admin.table("trivia_questions").insert(payload).execute()
    if not result.data:
        return APIResponse(success=False, message="Failed to create trivia question")
    return APIResponse(success=True, data=result.data[0])


def get_random_trivia(relationship_id: str, user_id: str) -> APIResponse:
    answered = supabase_admin.table("trivia_attempts") \
        .select("question_id") \
        .eq("user_id", user_id) \
        .execute()
    answered_ids = [a["question_id"] for a in (answered.data or [])]

    all_questions = supabase_admin.table("trivia_questions") \
        .select("id, question") \
        .eq("relationship_id", relationship_id) \
        .execute()

    unanswered = [q for q in (all_questions.data or []) if q["id"] not in answered_ids]

    if not unanswered:
        return APIResponse(success=True, data=None, message="All questions answered!")

    import random
    chosen = random.choice(unanswered)
    return APIResponse(success=True, data=chosen)


def submit_trivia_answer(question_id: str, relationship_id: str, user_id: str, answer: str) -> APIResponse:
    try:
        q = supabase_admin.table("trivia_questions") \
            .select("*") \
            .eq("id", question_id) \
            .eq("relationship_id", relationship_id) \
            .maybe_single() \
            .execute()
        question = q.data if q else None
    except Exception:
        question = None

    if not question:
        return APIResponse(success=False, message="Question not found")

    is_correct = answer.strip().lower() == question["correct_answer"].strip().lower()

    result = supabase_admin.table("trivia_attempts").insert({
        "question_id": question_id,
        "user_id": user_id,
        "answer": answer,
        "is_correct": is_correct,
    }).execute()

    if is_correct:
        _award_xp(relationship_id, user_id, 10, "trivia_correct", question_id)

    return APIResponse(success=True, data={
        "is_correct": is_correct,
        "correct_answer": question["correct_answer"],
        "attempt": result.data[0] if result.data else {},
    })


def get_trivia_score(relationship_id: str, user_id: str) -> APIResponse:
    attempts = supabase_admin.table("trivia_attempts") \
        .select("is_correct") \
        .eq("user_id", user_id) \
        .execute()

    total = len(attempts.data or [])
    correct = sum(1 for a in (attempts.data or []) if a["is_correct"])

    return APIResponse(success=True, data={
        "total_attempted": total,
        "correct": correct,
        "incorrect": total - correct,
        "score_percent": round((correct / total) * 100) if total > 0 else 0,
    })


# ─────────────────────────────────────────
# RELATIONSHIP SEASONS
# ─────────────────────────────────────────

def create_season(relationship_id: str, user_id: str, data: dict) -> APIResponse:
    payload = {
        "relationship_id": relationship_id,
        "created_by": user_id,
        "season_name": data["season_name"],
        "custom_name": data.get("custom_name"),
        "description": data.get("description"),
        "start_date": _to_str(data["start_date"]),
        "end_date": _to_str(data.get("end_date")),
    }
    result = supabase_admin.table("relationship_seasons").insert(payload).execute()
    if not result.data:
        return APIResponse(success=False, message="Failed to create season")

    _award_xp(relationship_id, user_id, 3, "season_create", result.data[0]["id"])
    return APIResponse(success=True, data=result.data[0])


def get_seasons(relationship_id: str) -> APIResponse:
    result = supabase_admin.table("relationship_seasons") \
        .select("*") \
        .eq("relationship_id", relationship_id) \
        .order("start_date", desc=False) \
        .execute()
    return APIResponse(success=True, data=result.data or [])


def update_season(season_id: str, relationship_id: str, user_id: str, data: dict) -> APIResponse:
    try:
        result = supabase_admin.table("relationship_seasons") \
            .select("id, created_by") \
            .eq("id", season_id) \
            .eq("relationship_id", relationship_id) \
            .maybe_single() \
            .execute()
        season = result.data if result else None
    except Exception:
        season = None

    if not season:
        return APIResponse(success=False, message="Season not found")
    if season["created_by"] != user_id:
        return APIResponse(success=False, message="Not authorized")

    update_payload = {k: _to_str(v) for k, v in data.items() if v is not None}
    result = supabase_admin.table("relationship_seasons") \
        .update(update_payload) \
        .eq("id", season_id) \
        .execute()
    return APIResponse(success=True, data=result.data[0] if result.data else {})


def delete_season(season_id: str, relationship_id: str, user_id: str) -> APIResponse:
    try:
        result = supabase_admin.table("relationship_seasons") \
            .select("id, created_by") \
            .eq("id", season_id) \
            .eq("relationship_id", relationship_id) \
            .maybe_single() \
            .execute()
        season = result.data if result else None
    except Exception:
        season = None

    if not season:
        return APIResponse(success=False, message="Season not found")
    if season["created_by"] != user_id:
        return APIResponse(success=False, message="Not authorized")

    supabase_admin.table("relationship_seasons").delete().eq("id", season_id).execute()
    return APIResponse(success=True, message="Season deleted")


# ─────────────────────────────────────────
# WEEKLY CHALLENGES
# ─────────────────────────────────────────

def create_challenge(relationship_id: str, data: dict) -> APIResponse:
    payload = {
        "relationship_id": relationship_id,
        "title": data["title"],
        "description": data.get("description"),
        "week_start": _to_str(data["week_start"]),
        "week_end": _to_str(data["week_end"]),
        "source": data.get("source", "custom"),
    }
    result = supabase_admin.table("challenges").insert(payload).execute()
    if not result.data:
        return APIResponse(success=False, message="Failed to create challenge")
    return APIResponse(success=True, data=result.data[0])


def get_challenges(relationship_id: str) -> APIResponse:
    result = supabase_admin.table("challenges") \
        .select("*, challenge_completions(*)") \
        .eq("relationship_id", relationship_id) \
        .order("week_start", desc=True) \
        .execute()
    return APIResponse(success=True, data=result.data or [])


def complete_challenge(challenge_id: str, relationship_id: str, user_id: str, note: str = None) -> APIResponse:
    try:
        c = supabase_admin.table("challenges") \
            .select("id") \
            .eq("id", challenge_id) \
            .eq("relationship_id", relationship_id) \
            .maybe_single() \
            .execute()
        challenge = c.data if c else None
    except Exception:
        challenge = None

    if not challenge:
        return APIResponse(success=False, message="Challenge not found")

    result = supabase_admin.table("challenge_completions").upsert({
        "challenge_id": challenge_id,
        "user_id": user_id,
        "note": note,
    }, on_conflict="challenge_id,user_id").execute()

    _award_xp(relationship_id, user_id, 12, "challenge_complete", challenge_id)
    return APIResponse(success=True, data=result.data[0] if result.data else {})


# ─────────────────────────────────────────
# MOOD TIMELINE
# ─────────────────────────────────────────

def get_mood_timeline(relationship_id: str, year: int) -> APIResponse:
    """Aggregates mood_logs for both partners for a given year, grouped by month."""
    start = f"{year}-01-01"
    end = f"{year}-12-31"

    result = supabase_admin.table("mood_logs") \
        .select("user_id, mood, logged_at") \
        .eq("relationship_id", relationship_id) \
        .gte("logged_at", start) \
        .lte("logged_at", end) \
        .order("logged_at", desc=False) \
        .execute()

    logs = result.data or []

    from collections import defaultdict
    monthly = defaultdict(lambda: defaultdict(list))

    mood_score = {
        "happy": 5, "loved": 5, "grateful": 4, "excited": 4,
        "calm": 3, "okay": 3, "tired": 2, "anxious": 2,
        "sad": 1, "angry": 1
    }

    for log in logs:
        month = log["logged_at"][:7]
        user = log["user_id"]
        score = mood_score.get(log["mood"], 3)
        monthly[month][user].append(score)

    timeline = {}
    for month, users in monthly.items():
        timeline[month] = {
            user: round(sum(scores) / len(scores), 2)
            for user, scores in users.items()
        }

    return APIResponse(success=True, data={
        "year": year,
        "timeline": timeline,
        "total_logs": len(logs),
    })


# ─────────────────────────────────────────
# HELPER
# ─────────────────────────────────────────

def _award_xp(relationship_id: str, user_id: str, amount: int, action_type: str, reference_id: str = None):
    try:
        supabase_admin.table("xp_transactions").insert({
            "relationship_id": relationship_id,
            "user_id": user_id,
            "amount": amount,
            "action_type": action_type,
            "reference_id": reference_id,
        }).execute()
    except Exception:
        pass
