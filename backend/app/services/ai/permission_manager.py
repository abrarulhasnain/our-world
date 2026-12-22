"""
Permission Manager — checks what AI features a user has enabled.
AI never accesses data without passing through this check first.
"""

from app.db.client import supabase_admin


def get_permissions(user_id: str, relationship_id: str) -> dict:
    """Returns the user AI permission settings. Creates defaults if not exists."""
    try:
        result = supabase_admin.table("ai_permissions") \
            .select("*") \
            .eq("user_id", user_id) \
            .eq("relationship_id", relationship_id) \
            .maybe_single() \
            .execute()
        perms = result.data if result else None
    except Exception:
        perms = None

    if not perms:
        # Create default permissions
        default = {
            "user_id": user_id,
            "relationship_id": relationship_id,
            "ai_enabled": True,
            "feature_journal": True,
            "feature_insights": True,
            "feature_conflict_analysis": True,
            "feature_love_language": True,
            "feature_conversation_starters": True,
            "feature_daily_needs": True,
            "feature_daily_questions": True,
            "feature_gift_planner": True,
            "feature_date_planner": True,
            "feature_memory_search": True,
            "feature_letter_writer": True,
            "feature_mood_analyzer": True,
            "feature_anniversary_planner": True,
            "feature_trivia_generator": True,
            "feature_predictions": True,
            "feature_year_review": True,
        }
        try:
            supabase_admin.table("ai_permissions").insert(default).execute()
        except Exception:
            pass
        return default

    return perms


def is_feature_allowed(user_id: str, relationship_id: str, feature: str) -> tuple[bool, str]:
    """
    Check if a specific AI feature is allowed for this user.
    Returns (allowed: bool, reason: str)
    """
    perms = get_permissions(user_id, relationship_id)

    if not perms.get("ai_enabled", True):
        return False, "AI access is disabled. Enable it in Settings."

    feature_map = {
        "journal": "feature_journal",
        "insights": "feature_insights",
        "conflict_analysis": "feature_conflict_analysis",
        "love_language": "feature_love_language",
        "conversation_starters": "feature_conversation_starters",
        "daily_needs": "feature_daily_needs",
        "daily_questions": "feature_daily_questions",
        "gift_planner": "feature_gift_planner",
        "date_planner": "feature_date_planner",
        "memory_search": "feature_memory_search",
        "letter_writer": "feature_letter_writer",
        "mood_analyzer": "feature_mood_analyzer",
        "anniversary_planner": "feature_anniversary_planner",
        "trivia_generator": "feature_trivia_generator",
        "predictions": "feature_predictions",
        "year_review": "feature_year_review",
        "assistant": "ai_enabled",
        "health_pulse": "feature_insights",
        "what_we_overcame": "feature_insights",
        "challenge_generator": "feature_insights",
        "nickname_generator": "ai_enabled",
        "our_story": "ai_enabled",
        "this_time_last_year": "feature_memory_search",
    }

    perm_key = feature_map.get(feature)
    if not perm_key:
        return True, ""

    if not perms.get(perm_key, True):
        return False, f"This AI feature is disabled. Enable it in AI Settings."

    return True, ""


def track_usage(relationship_id: str, user_id: str, feature: str, tokens: int = 0):
    """Log AI usage for free tier monitoring."""
    try:
        supabase_admin.table("ai_usage").insert({
            "relationship_id": relationship_id,
            "user_id": user_id,
            "feature": feature,
            "tokens_used": tokens,
        }).execute()
    except Exception:
        pass
