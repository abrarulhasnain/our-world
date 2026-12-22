"""
Main AI Service — connects context builder, prompt manager, and Groq.
All 23 AI features are handled here.
"""

from datetime import datetime, timezone
from app.db.client import supabase_admin
from app.models.common import APIResponse
from app.services.ai import groq_service as groq
from app.services.ai import prompt_manager as prompts
from app.services.ai import context_builder as ctx
from app.services.ai import permission_manager as perms


def _save_generated(relationship_id: str, user_id: str, content_type: str,
                    content: str, title: str = None, reference_id: str = None) -> str:
    """Save AI generated content to database."""
    try:
        result = supabase_admin.table("ai_generated_content").insert({
            "relationship_id": relationship_id,
            "user_id": user_id,
            "content_type": content_type,
            "title": title,
            "content": content,
            "reference_id": reference_id,
            "model_used": "openai/gpt-oss-20b",
        }).execute()
        return result.data[0]["id"] if result.data else None
    except Exception:
        return None


def _save_message(conversation_id: str, role: str, content: str):
    """Save a message to conversation history."""
    try:
        supabase_admin.table("ai_messages").insert({
            "conversation_id": conversation_id,
            "role": role,
            "content": content,
        }).execute()
    except Exception:
        pass


# ─────────────────────────────────────────
# AI ASSISTANT CHAT
# ─────────────────────────────────────────

def chat_with_assistant(relationship_id: str, user_id: str,
                        message: str, conversation_id: str = None) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "assistant")
    if not allowed:
        return APIResponse(success=False, message=reason)

    # Get or create conversation
    if not conversation_id:
        result = supabase_admin.table("ai_conversations").insert({
            "relationship_id": relationship_id,
            "user_id": user_id,
            "feature": "assistant",
            "title": message[:50],
        }).execute()
        conversation_id = result.data[0]["id"] if result.data else None

    # Load conversation history
    history = []
    if conversation_id:
        msgs = supabase_admin.table("ai_messages") \
            .select("role, content") \
            .eq("conversation_id", conversation_id) \
            .order("created_at", desc=False) \
            .limit(20) \
            .execute()
        history = [{"role": m["role"], "content": m["content"]} for m in (msgs.data or [])]

    # Build context
    basic = ctx.get_basic_context(relationship_id)
    know_me = ctx.get_know_me_context(relationship_id)
    future = ctx.get_future_plans_context(relationship_id)
    mentioned = ctx.get_mentioned_items_context(relationship_id)

    relationship_context = f"{basic}\n\nPersonal preferences:\n{know_me}\n\nFuture plans:\n{future}\n\nMentioned items:\n{mentioned}"

    # Build messages
    # Daily question answers (only if the user has the feature enabled)
    allowed_dq, _ = perms.is_feature_allowed(user_id, relationship_id, "daily_questions")
    if allowed_dq:
        dq_context = ctx.get_daily_answers_context(relationship_id)
        if dq_context:
            relationship_context += f"\n\nDaily question answers:\n{dq_context}"

    messages = prompts.assistant_prompt(relationship_context, "")
    messages = messages[:-1]  # Remove last user message
    messages += history
    messages.append({"role": "user", "content": message})

    response = groq.chat(messages, max_tokens=800)

    # Save messages
    _save_message(conversation_id, "user", message)
    _save_message(conversation_id, "assistant", response)

    perms.track_usage(relationship_id, user_id, "assistant")

    return APIResponse(success=True, data={
        "response": response,
        "conversation_id": conversation_id,
    })


# ─────────────────────────────────────────
# MEMORY SEARCH
# ─────────────────────────────────────────

def search_memories_ai(relationship_id: str, user_id: str, query: str) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "memory_search")
    if not allowed:
        return APIResponse(success=False, message=reason)

    memories = ctx.get_memories_for_search(relationship_id)
    messages = prompts.memory_search_prompt(memories, query)
    response = groq.chat(messages, max_tokens=600)

    perms.track_usage(relationship_id, user_id, "memory_search")
    return APIResponse(success=True, data={"result": response})


# ─────────────────────────────────────────
# MONTHLY JOURNAL
# ─────────────────────────────────────────

def generate_monthly_journal(relationship_id: str, user_id: str,
                              year: int, month: int) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "journal")
    if not allowed:
        return APIResponse(success=False, message=reason)

    # Check if already generated this month
    month_str = f"{year}-{month:02d}-01"
    try:
        existing = supabase_admin.table("ai_generated_content") \
            .select("id, content") \
            .eq("relationship_id", relationship_id) \
            .eq("content_type", "journal") \
            .eq("reference_id", None) \
            .gte("created_at", month_str) \
            .maybe_single() \
            .execute()
        if existing and existing.data:
            return APIResponse(success=True, data=existing.data, message="cached")
    except Exception:
        pass

    month_name = datetime(year, month, 1).strftime("%B %Y")
    data = ctx.get_monthly_data_context(relationship_id, year, month)
    messages = prompts.monthly_journal_prompt(month_name, data)
    response = groq.chat(messages, max_tokens=1000)

    _save_generated(relationship_id, user_id, "journal", response, title=month_name)
    perms.track_usage(relationship_id, user_id, "journal")

    return APIResponse(success=True, data={"content": response, "month": month_name})


# ─────────────────────────────────────────
# CONVERSATION STARTERS
# ─────────────────────────────────────────

def generate_conversation_starters(relationship_id: str, user_id: str) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "conversation_starters")
    if not allowed:
        return APIResponse(success=False, message=reason)

    basic = ctx.get_basic_context(relationship_id)
    future = ctx.get_future_plans_context(relationship_id)
    context = f"{basic}\n\nFuture plans:\n{future}"

    messages = prompts.conversation_starters_prompt(context)
    response = groq.chat(messages, max_tokens=400)

    _save_generated(relationship_id, user_id, "conversation_starters", response)
    perms.track_usage(relationship_id, user_id, "conversation_starters")

    return APIResponse(success=True, data={"starters": response})


# ─────────────────────────────────────────
# MEMORY STORY
# ─────────────────────────────────────────

def generate_memory_story(relationship_id: str, user_id: str, memory_id: str) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "assistant")
    if not allowed:
        return APIResponse(success=False, message=reason)

    try:
        result = supabase_admin.table("memories") \
            .select("*") \
            .eq("id", memory_id) \
            .eq("relationship_id", relationship_id) \
            .maybe_single() \
            .execute()
        memory = result.data if result else None
    except Exception:
        memory = None

    if not memory:
        return APIResponse(success=False, message="Memory not found")

    messages = prompts.memory_story_prompt(memory)
    response = groq.chat(messages, max_tokens=600)

    _save_generated(relationship_id, user_id, "memory_story", response,
                    title=memory["title"], reference_id=memory_id)
    perms.track_usage(relationship_id, user_id, "memory_story")

    return APIResponse(success=True, data={"story": response})


# ─────────────────────────────────────────
# GIFT PLANNER
# ─────────────────────────────────────────

def generate_gift_plan(relationship_id: str, user_id: str,
                        budget: str = None) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "gift_planner")
    if not allowed:
        return APIResponse(success=False, message=reason)

    know_me = ctx.get_know_me_context(relationship_id)
    mentioned = ctx.get_mentioned_items_context(relationship_id)
    context = f"Personal preferences:\n{know_me}\n\nThings they mentioned wanting:\n{mentioned}"

    messages = prompts.gift_planner_prompt(context, budget)
    response = groq.chat(messages, max_tokens=600)

    _save_generated(relationship_id, user_id, "gift_plan", response)
    perms.track_usage(relationship_id, user_id, "gift_planner")

    return APIResponse(success=True, data={"suggestions": response})


# ─────────────────────────────────────────
# DATE PLANNER
# ─────────────────────────────────────────

def generate_date_plan(relationship_id: str, user_id: str,
                        budget: str = None, time_available: str = None) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "date_planner")
    if not allowed:
        return APIResponse(success=False, message=reason)

    know_me = ctx.get_know_me_context(relationship_id)
    future = ctx.get_future_plans_context(relationship_id)
    context = f"Preferences:\n{know_me}\n\nThings they want to do:\n{future}"

    messages = prompts.date_planner_prompt(context, budget, time_available)
    response = groq.chat(messages, max_tokens=600)

    _save_generated(relationship_id, user_id, "date_plan", response)
    perms.track_usage(relationship_id, user_id, "date_planner")

    return APIResponse(success=True, data={"ideas": response})


# ─────────────────────────────────────────
# LETTER WRITER
# ─────────────────────────────────────────

def generate_letter(relationship_id: str, user_id: str,
                     letter_type: str, notes: str) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "letter_writer")
    if not allowed:
        return APIResponse(success=False, message=reason)

    know_me = ctx.get_know_me_context(relationship_id)
    basic = ctx.get_basic_context(relationship_id)
    context = f"{basic}\n\nAbout the recipient:\n{know_me}"

    messages = prompts.letter_writer_prompt(letter_type, context, notes)
    response = groq.chat(messages, max_tokens=700)

    _save_generated(relationship_id, user_id, "letter", response, title=f"{letter_type} letter")
    perms.track_usage(relationship_id, user_id, "letter_writer")

    return APIResponse(success=True, data={"letter": response})


# ─────────────────────────────────────────
# MOOD PATTERN ANALYZER
# ─────────────────────────────────────────

def analyze_mood_patterns(relationship_id: str, user_id: str) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "mood_analyzer")
    if not allowed:
        return APIResponse(success=False, message=reason)

    mood_data = ctx.get_mood_context(relationship_id)
    messages = prompts.mood_pattern_prompt(mood_data)
    response = groq.chat(messages, max_tokens=400)

    supabase_admin.table("ai_insights").insert({
        "relationship_id": relationship_id,
        "insight_type": "mood_pattern",
        "content": response,
    }).execute()

    perms.track_usage(relationship_id, user_id, "mood_analyzer")
    return APIResponse(success=True, data={"analysis": response})


# ─────────────────────────────────────────
# RELATIONSHIP HEALTH PULSE
# ─────────────────────────────────────────

def get_health_pulse(relationship_id: str, user_id: str) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "health_pulse")
    if not allowed:
        return APIResponse(success=False, message=reason)

    checkins = ctx.get_checkins_context(relationship_id, limit=2)
    mood = ctx.get_mood_context(relationship_id)
    weekly_data = f"Recent check-ins:\n{checkins}\n\nMood summary:\n{mood}"

    messages = prompts.health_pulse_prompt(weekly_data)
    response = groq.chat(messages, max_tokens=400)

    supabase_admin.table("ai_insights").insert({
        "relationship_id": relationship_id,
        "insight_type": "general",
        "content": response,
    }).execute()

    perms.track_usage(relationship_id, user_id, "health_pulse")
    return APIResponse(success=True, data={"pulse": response})


# ─────────────────────────────────────────
# ANNIVERSARY PLANNER
# ─────────────────────────────────────────

def generate_anniversary_plan(relationship_id: str, user_id: str) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "anniversary_planner")
    if not allowed:
        return APIResponse(success=False, message=reason)

    basic = ctx.get_basic_context(relationship_id)
    know_me = ctx.get_know_me_context(relationship_id)
    memories = ctx.get_memories_context(relationship_id, limit=5)
    context = f"{basic}\n\nPreferences:\n{know_me}\n\nFavorite memories:\n{memories}"

    try:
        rel = supabase_admin.table("relationships") \
            .select("anniversary_date") \
            .eq("id", relationship_id) \
            .maybe_single() \
            .execute()
        anniversary = rel.data.get("anniversary_date", "upcoming anniversary") if rel.data else "upcoming anniversary"
    except Exception:
        anniversary = "upcoming anniversary"

    messages = prompts.anniversary_planner_prompt(context, anniversary)
    response = groq.chat(messages, max_tokens=700)

    _save_generated(relationship_id, user_id, "anniversary_plan", response,
                    title=f"Anniversary Plan")
    perms.track_usage(relationship_id, user_id, "anniversary_planner")

    return APIResponse(success=True, data={"plan": response})


# ─────────────────────────────────────────
# TRIVIA GENERATOR
# ─────────────────────────────────────────

def generate_trivia_questions(relationship_id: str, user_id: str) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "trivia_generator")
    if not allowed:
        return APIResponse(success=False, message=reason)

    know_me = ctx.get_know_me_context(relationship_id)
    messages = prompts.trivia_generator_prompt(know_me)
    response = groq.chat(messages, max_tokens=600)

    # Parse and save questions to trivia_questions table
    lines = response.strip().split("\n")
    questions_saved = 0
    i = 0
    while i < len(lines):
        line = lines[i].strip()
        if line.startswith("Q:"):
            question = line[2:].strip()
            if i + 1 < len(lines) and lines[i + 1].strip().startswith("A:"):
                answer = lines[i + 1].strip()[2:].strip()
                try:
                    supabase_admin.table("trivia_questions").insert({
                        "relationship_id": relationship_id,
                        "question": question,
                        "correct_answer": answer,
                        "source_entity": "know_me",
                    }).execute()
                    questions_saved += 1
                except Exception:
                    pass
                i += 2
                continue
        i += 1

    perms.track_usage(relationship_id, user_id, "trivia_generator")
    return APIResponse(success=True, data={
        "raw": response,
        "questions_saved": questions_saved,
    })


# ─────────────────────────────────────────
# CHALLENGE GENERATOR
# ─────────────────────────────────────────

def generate_challenges(relationship_id: str, user_id: str) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "assistant")
    if not allowed:
        return APIResponse(success=False, message=reason)

    basic = ctx.get_basic_context(relationship_id)
    future = ctx.get_future_plans_context(relationship_id)
    context = f"{basic}\n\nThings they want to do:\n{future}"

    messages = prompts.challenge_generator_prompt(context)
    response = groq.chat(messages, max_tokens=500)

    _save_generated(relationship_id, user_id, "challenge", response)
    perms.track_usage(relationship_id, user_id, "challenge_generator")

    return APIResponse(success=True, data={"challenges": response})


# ─────────────────────────────────────────
# COMPLETE OUR STORY
# ─────────────────────────────────────────

def continue_our_story(relationship_id: str, user_id: str, starter: str) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "our_story")
    if not allowed:
        return APIResponse(success=False, message=reason)

    basic = ctx.get_basic_context(relationship_id)
    messages = prompts.our_story_prompt(starter, basic)
    response = groq.chat(messages, max_tokens=300)

    _save_generated(relationship_id, user_id, "our_story", f"{starter}\n\n{response}")
    perms.track_usage(relationship_id, user_id, "our_story")

    return APIResponse(success=True, data={"continuation": response})


# ─────────────────────────────────────────
# NICKNAME GENERATOR
# ─────────────────────────────────────────

def generate_nicknames(relationship_id: str, user_id: str) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "nickname_generator")
    if not allowed:
        return APIResponse(success=False, message=reason)

    know_me = ctx.get_know_me_context(relationship_id)
    basic = ctx.get_basic_context(relationship_id)
    context = f"{basic}\n\nPersonality and preferences:\n{know_me}"

    messages = prompts.nickname_generator_prompt(context)
    response = groq.chat(messages, max_tokens=500)

    _save_generated(relationship_id, user_id, "nickname", response)
    perms.track_usage(relationship_id, user_id, "nickname_generator")

    return APIResponse(success=True, data={"nicknames": response})


# ─────────────────────────────────────────
# THIS TIME LAST YEAR
# ─────────────────────────────────────────

def this_time_last_year(relationship_id: str, user_id: str) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "this_time_last_year")
    if not allowed:
        return APIResponse(success=False, message=reason)

    memories = ctx.get_this_time_last_year_context(relationship_id)
    current_date = datetime.now(timezone.utc).strftime("%B %d, %Y")

    messages = prompts.this_time_last_year_prompt(memories, current_date)
    response = groq.chat(messages, max_tokens=400)

    _save_generated(relationship_id, user_id, "this_time_last_year", response)
    perms.track_usage(relationship_id, user_id, "this_time_last_year")

    return APIResponse(success=True, data={"reflection": response})


# ─────────────────────────────────────────
# RELATIONSHIP PREDICTIONS
# ─────────────────────────────────────────

def generate_predictions(relationship_id: str, user_id: str) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "predictions")
    if not allowed:
        return APIResponse(success=False, message=reason)

    basic = ctx.get_basic_context(relationship_id)
    future = ctx.get_future_plans_context(relationship_id)
    know_me = ctx.get_know_me_context(relationship_id)
    context = f"{basic}\n\nDreams and plans:\n{future}\n\nPreferences:\n{know_me}"

    messages = prompts.predictions_prompt(context)
    response = groq.chat(messages, max_tokens=500)

    _save_generated(relationship_id, user_id, "predictions", response)
    perms.track_usage(relationship_id, user_id, "predictions")

    return APIResponse(success=True, data={"predictions": response})


# ─────────────────────────────────────────
# WHAT WE OVERCAME
# ─────────────────────────────────────────

def what_we_overcame(relationship_id: str, user_id: str) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "what_we_overcame")
    if not allowed:
        return APIResponse(success=False, message=reason)

    issues = ctx.get_issues_context(relationship_id)
    checkins = ctx.get_checkins_context(relationship_id)

    messages = prompts.what_we_overcame_prompt(issues, checkins)
    response = groq.chat(messages, max_tokens=500)

    supabase_admin.table("ai_insights").insert({
        "relationship_id": relationship_id,
        "insight_type": "what_we_overcome",
        "content": response,
    }).execute()

    perms.track_usage(relationship_id, user_id, "what_we_overcame")
    return APIResponse(success=True, data={"story": response})


# ─────────────────────────────────────────
# CONFLICT PATTERN DETECTOR
# ─────────────────────────────────────────

def detect_conflict_patterns(relationship_id: str, user_id: str) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "conflict_analysis")
    if not allowed:
        return APIResponse(success=False, message=reason)

    issues = ctx.get_issues_context(relationship_id)
    messages = prompts.conflict_pattern_prompt(issues)
    response = groq.chat(messages, max_tokens=300)

    supabase_admin.table("ai_insights").insert({
        "relationship_id": relationship_id,
        "insight_type": "conflict_pattern",
        "content": response,
    }).execute()

    perms.track_usage(relationship_id, user_id, "conflict_analysis")
    return APIResponse(success=True, data={"patterns": response})


# ─────────────────────────────────────────
# LOVE LANGUAGE INSIGHTS
# ─────────────────────────────────────────

def analyze_love_language(relationship_id: str, user_id: str) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "love_language")
    if not allowed:
        return APIResponse(success=False, message=reason)

    memories = ctx.get_memories_context(relationship_id)
    mood = ctx.get_mood_context(relationship_id)
    activity_data = f"Recent memories:\n{memories}\n\nMood patterns:\n{mood}"

    messages = prompts.love_language_prompt(activity_data)
    response = groq.chat(messages, max_tokens=400)

    supabase_admin.table("ai_insights").insert({
        "relationship_id": relationship_id,
        "insight_type": "love_language",
        "content": response,
    }).execute()

    perms.track_usage(relationship_id, user_id, "love_language")
    return APIResponse(success=True, data={"insights": response})


# ─────────────────────────────────────────
# YEAR IN REVIEW
# ─────────────────────────────────────────

def generate_year_review(relationship_id: str, user_id: str, year: int) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "year_review")
    if not allowed:
        return APIResponse(success=False, message=reason)

    data = ctx.get_year_data_context(relationship_id, year)
    messages = prompts.year_review_prompt(str(year), data)
    response = groq.chat(messages, max_tokens=800)

    _save_generated(relationship_id, user_id, "year_review", response,
                    title=f"Year in Review {year}")
    perms.track_usage(relationship_id, user_id, "year_review")

    return APIResponse(success=True, data={"review": response})


# ─────────────────────────────────────────
# GET SAVED CONTENT
# ─────────────────────────────────────────

def get_saved_content(relationship_id: str, content_type: str = None) -> APIResponse:
    query = supabase_admin.table("ai_generated_content") \
        .select("*") \
        .eq("relationship_id", relationship_id) \
        .order("created_at", desc=True)

    if content_type:
        query = query.eq("content_type", content_type)

    result = query.limit(20).execute()
    return APIResponse(success=True, data=result.data or [])


# ─────────────────────────────────────────
# GET INSIGHTS
# ─────────────────────────────────────────

def get_insights(relationship_id: str) -> APIResponse:
    result = supabase_admin.table("ai_insights") \
        .select("*") \
        .eq("relationship_id", relationship_id) \
        .is_("dismissed_at", "null") \
        .order("created_at", desc=True) \
        .limit(10) \
        .execute()
    return APIResponse(success=True, data=result.data or [])


def dismiss_insight(insight_id: str, relationship_id: str) -> APIResponse:
    supabase_admin.table("ai_insights") \
        .update({"dismissed_at": datetime.now(timezone.utc).isoformat()}) \
        .eq("id", insight_id) \
        .eq("relationship_id", relationship_id) \
        .execute()
    return APIResponse(success=True, message="Insight dismissed")


# ─────────────────────────────────────────
# GET/UPDATE PERMISSIONS
# ─────────────────────────────────────────

def get_ai_permissions(relationship_id: str, user_id: str) -> APIResponse:
    permissions = perms.get_permissions(user_id, relationship_id)
    return APIResponse(success=True, data=permissions)


def update_ai_permissions(relationship_id: str, user_id: str, updates: dict) -> APIResponse:
    try:
        supabase_admin.table("ai_permissions") \
            .update(updates) \
            .eq("user_id", user_id) \
            .eq("relationship_id", relationship_id) \
            .execute()
        return APIResponse(success=True, message="Permissions updated")
    except Exception as e:
        return APIResponse(success=False, message=str(e))


# ─────────────────────────────────────────
# GET CONVERSATIONS
# ─────────────────────────────────────────

def get_conversations(relationship_id: str, user_id: str) -> APIResponse:
    result = supabase_admin.table("ai_conversations") \
        .select("*") \
        .eq("relationship_id", relationship_id) \
        .eq("user_id", user_id) \
        .order("updated_at", desc=True) \
        .limit(20) \
        .execute()
    return APIResponse(success=True, data=result.data or [])


def get_conversation_messages(conversation_id: str, relationship_id: str,
                               user_id: str) -> APIResponse:
    # Verify ownership
    try:
        conv = supabase_admin.table("ai_conversations") \
            .select("id") \
            .eq("id", conversation_id) \
            .eq("user_id", user_id) \
            .maybe_single() \
            .execute()
        if not conv.data:
            return APIResponse(success=False, message="Conversation not found")
    except Exception:
        return APIResponse(success=False, message="Conversation not found")

    result = supabase_admin.table("ai_messages") \
        .select("*") \
        .eq("conversation_id", conversation_id) \
        .order("created_at", desc=False) \
        .execute()
    return APIResponse(success=True, data=result.data or [])


def delete_conversation(conversation_id: str, user_id: str) -> APIResponse:
    supabase_admin.table("ai_conversations") \
        .delete() \
        .eq("id", conversation_id) \
        .eq("user_id", user_id) \
        .execute()
    return APIResponse(success=True, message="Conversation deleted")


# ─────────────────────────────────────────
# DAILY QUESTION INSIGHTS
# ─────────────────────────────────────────

def analyze_daily_answers(relationship_id: str, user_id: str) -> APIResponse:
    allowed, reason = perms.is_feature_allowed(user_id, relationship_id, "daily_questions")
    if not allowed:
        return APIResponse(success=False, message=reason)

    answers_text = ctx.get_daily_answers_context(relationship_id)

    # Count how many revealed questions exist (both partners answered)
    assignments = (
        supabase_admin.table("daily_question_assignments")
        .select("id")
        .eq("relationship_id", relationship_id)
        .execute()
    )
    assignment_ids = [a["id"] for a in (assignments.data or [])]
    revealed = 0
    if assignment_ids:
        answers = (
            supabase_admin.table("daily_question_answers")
            .select("assignment_id, user_id")
            .in_("assignment_id", assignment_ids)
            .execute()
        )
        ans_by = {}
        for r in (answers.data or []):
            ans_by.setdefault(r["assignment_id"], set()).add(r["user_id"])
        revealed = sum(1 for users in ans_by.values() if len(users) >= 2)

    if revealed < 3:
        return APIResponse(
            success=False,
            message="Answer a few more daily questions together first (at least 3).",
        )

    messages = prompts.daily_answers_prompt(answers_text)
    response = groq.chat(messages, max_tokens=600)

    _save_generated(relationship_id, user_id, "daily_question_insights",
                    response, title="Daily Question Insights")
    perms.track_usage(relationship_id, user_id, "daily_questions")
    return APIResponse(success=True, data={"insights": response})

