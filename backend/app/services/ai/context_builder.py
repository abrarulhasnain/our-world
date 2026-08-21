"""
Context Builder — gathers permitted relationship data for AI features.
AI never gets unrestricted DB access — only what this builder provides.
"""

from app.db.client import supabase_admin
from datetime import datetime, timezone, timedelta


def get_basic_context(relationship_id: str) -> str:
    """Basic relationship info — always included."""
    try:
        rel = supabase_admin.table("relationships") \
            .select("relationship_name, anniversary_date") \
            .eq("id", relationship_id) \
            .maybe_single() \
            .execute()

        members = supabase_admin.table("profiles") \
            .select("display_name") \
            .in_("id", [
                m["user_id"] for m in
                supabase_admin.table("relationship_members")
                .select("user_id")
                .eq("relationship_id", relationship_id)
                .execute().data or []
            ]) \
            .execute()

        names = [m["display_name"] for m in (members.data or [])]
        rel_data = rel.data if rel else {}

        return f"""Partners: {" and ".join(names)}
Relationship name: {rel_data.get("relationship_name", "Our World")}
Anniversary: {rel_data.get("anniversary_date", "Not set")}"""
    except Exception:
        return "A couple using Our World."


def get_know_me_context(relationship_id: str) -> str:
    """Both partners Know Me entries."""
    try:
        entries = supabase_admin.table("know_me_entries") \
            .select("title, value, user_id, know_me_categories(name)") \
            .eq("know_me_categories.relationship_id", relationship_id) \
            .execute()

        if not entries.data:
            return "No personal preferences recorded yet."

        lines = []
        for e in entries.data:
            category = e.get("know_me_categories", {})
            cat_name = category.get("name", "General") if category else "General"
            lines.append(f"- [{cat_name}] {e['title']}: {e['value']}")

        return "\n".join(lines)
    except Exception:
        return ""


def get_memories_context(relationship_id: str, limit: int = 10) -> str:
    """Recent shared memories."""
    try:
        memories = supabase_admin.table("memories") \
            .select("title, description, memory_date, location") \
            .eq("relationship_id", relationship_id) \
            .eq("visibility", "shared") \
            .order("memory_date", desc=True) \
            .limit(limit) \
            .execute()

        if not memories.data:
            return "No memories recorded yet."

        lines = []
        for m in (memories.data or []):
            lines.append(f"- {m['memory_date']}: {m['title']} ({m.get('location', '')})\n  {m.get('description', '')[:100]}")

        return "\n".join(lines)
    except Exception:
        return ""


def get_memories_for_search(relationship_id: str) -> str:
    """All shared memories for search — more detail."""
    try:
        memories = supabase_admin.table("memories") \
            .select("id, title, description, memory_date, location, tags") \
            .eq("relationship_id", relationship_id) \
            .eq("visibility", "shared") \
            .order("memory_date", desc=True) \
            .limit(50) \
            .execute()

        if not memories.data:
            return "No memories found."

        lines = []
        for m in (memories.data or []):
            lines.append(
                f"ID: {m['id']} | Date: {m['memory_date']} | Title: {m['title']}\n"
                f"Location: {m.get('location', 'N/A')} | Description: {m.get('description', '')[:200]}"
            )

        return "\n\n".join(lines)
    except Exception:
        return ""


def get_mentioned_items_context(relationship_id: str) -> str:
    """Things partners have mentioned wanting."""
    try:
        items = supabase_admin.table("mentioned_items") \
            .select("content, status") \
            .eq("relationship_id", relationship_id) \
            .eq("status", "unused") \
            .limit(20) \
            .execute()

        if not items.data:
            return "No mentioned items recorded."

        return "\n".join([f"- {i['content']}" for i in (items.data or [])])
    except Exception:
        return ""


def get_future_plans_context(relationship_id: str) -> str:
    """Future plans and dreams."""
    try:
        plans = supabase_admin.table("future_plans") \
            .select("title, description, category, status") \
            .eq("relationship_id", relationship_id) \
            .neq("status", "completed") \
            .limit(15) \
            .execute()

        if not plans.data:
            return "No future plans recorded yet."

        lines = [f"- [{p['category']}] {p['title']}: {p.get('description', '')[:80]}"
                 for p in (plans.data or [])]
        return "\n".join(lines)
    except Exception:
        return ""


def get_checkins_context(relationship_id: str, limit: int = 4) -> str:
    """Recent check-ins."""
    try:
        checkins = supabase_admin.table("checkins") \
            .select("checkin_date, what_went_well, what_bothered, improvement") \
            .eq("relationship_id", relationship_id) \
            .order("checkin_date", desc=True) \
            .limit(limit) \
            .execute()

        if not checkins.data:
            return "No check-ins recorded yet."

        lines = []
        for c in (checkins.data or []):
            lines.append(
                f"Date: {c['checkin_date']}\n"
                f"  Went well: {c.get('what_went_well', '')[:80]}\n"
                f"  Bothered: {c.get('what_bothered', '')[:80]}\n"
                f"  Improve: {c.get('improvement', '')[:80]}"
            )
        return "\n".join(lines)
    except Exception:
        return ""


def get_issues_context(relationship_id: str) -> str:
    """Recent resolved and unresolved issues — for conflict pattern."""
    try:
        issues = supabase_admin.table("relationship_issues") \
            .select("title, what_happened, status, created_at") \
            .eq("relationship_id", relationship_id) \
            .order("created_at", desc=True) \
            .limit(10) \
            .execute()

        if not issues.data:
            return "No issues recorded."

        lines = [f"- [{i['status']}] {i['title']}: {i.get('what_happened', '')[:100]}"
                 for i in (issues.data or [])]
        return "\n".join(lines)
    except Exception:
        return ""


def get_mood_context(relationship_id: str) -> str:
    """Recent mood logs for both partners."""
    try:
        thirty_days_ago = (datetime.now(timezone.utc) - timedelta(days=30)).isoformat()

        moods = supabase_admin.table("mood_logs") \
            .select("user_id, mood, logged_at") \
            .eq("relationship_id", relationship_id) \
            .gte("logged_at", thirty_days_ago) \
            .order("logged_at", desc=True) \
            .execute()

        if not moods.data:
            return "No mood data recorded."

        from collections import Counter
        mood_counts = Counter([m["mood"] for m in (moods.data or [])])
        summary = ", ".join([f"{mood}: {count}x" for mood, count in mood_counts.most_common()])
        return f"Last 30 days mood summary: {summary}"
    except Exception:
        return ""


def get_monthly_data_context(relationship_id: str, year: int, month: int) -> str:
    """All activity for a specific month — for journal generation."""
    start = f"{year}-{month:02d}-01"
    end = f"{year}-{month:02d}-28"

    sections = []

    try:
        memories = supabase_admin.table("memories") \
            .select("title, memory_date, description") \
            .eq("relationship_id", relationship_id) \
            .eq("visibility", "shared") \
            .gte("memory_date", start) \
            .lte("memory_date", end) \
            .execute()
        if memories.data:
            titles = [m["title"] for m in memories.data]
            sections.append(f"Memories created: {', '.join(titles)}")
    except Exception:
        pass

    try:
        treats = supabase_admin.table("treats") \
            .select("title, status") \
            .eq("relationship_id", relationship_id) \
            .gte("created_at", start) \
            .lte("created_at", end) \
            .execute()
        if treats.data:
            completed = [t["title"] for t in treats.data if t["status"] == "completed"]
            if completed:
                sections.append(f"Treats completed: {', '.join(completed)}")
    except Exception:
        pass

    try:
        checkins = supabase_admin.table("checkins") \
            .select("what_went_well, what_made_happy") \
            .eq("relationship_id", relationship_id) \
            .gte("checkin_date", start) \
            .lte("checkin_date", end) \
            .execute()
        if checkins.data:
            highlights = [c["what_went_well"] for c in checkins.data if c.get("what_went_well")]
            if highlights:
                sections.append(f"Check-in highlights: {'; '.join(highlights[:3])}")
    except Exception:
        pass

    try:
        affection = supabase_admin.table("affection_debts") \
            .select("affection_type, quantity") \
            .eq("relationship_id", relationship_id) \
            .gte("created_at", start) \
            .lte("created_at", end) \
            .execute()
        if affection.data:
            total = sum([a["quantity"] for a in affection.data])
            sections.append(f"Affection interactions: {total} total")
    except Exception:
        pass

    return "\n".join(sections) if sections else "A quiet month with no recorded activity."


def get_year_data_context(relationship_id: str, year: int) -> str:
    """Annual summary data for year review."""
    sections = []

    try:
        memories = supabase_admin.table("memories") \
            .select("title, memory_date") \
            .eq("relationship_id", relationship_id) \
            .eq("visibility", "shared") \
            .gte("memory_date", f"{year}-01-01") \
            .lte("memory_date", f"{year}-12-31") \
            .execute()
        if memories.data:
            sections.append(f"Total memories: {len(memories.data)}")
            titles = [m["title"] for m in memories.data[:5]]
            sections.append(f"Notable memories: {', '.join(titles)}")
    except Exception:
        pass

    try:
        treats = supabase_admin.table("treats") \
            .select("title, status") \
            .eq("relationship_id", relationship_id) \
            .gte("created_at", f"{year}-01-01") \
            .lte("created_at", f"{year}-12-31") \
            .execute()
        if treats.data:
            completed = len([t for t in treats.data if t["status"] == "completed"])
            sections.append(f"Treats completed: {completed}")
    except Exception:
        pass

    try:
        plans = supabase_admin.table("future_plans") \
            .select("title, status") \
            .eq("relationship_id", relationship_id) \
            .eq("status", "completed") \
            .gte("created_at", f"{year}-01-01") \
            .lte("created_at", f"{year}-12-31") \
            .execute()
        if plans.data:
            sections.append(f"Future plans completed: {len(plans.data)}")
    except Exception:
        pass

    return "\n".join(sections) if sections else f"No recorded activity found for {year}."


def get_this_time_last_year_context(relationship_id: str) -> str:
    """Memories from around this time last year."""
    try:
        now = datetime.now(timezone.utc)
        last_year = now.year - 1
        month = now.month
        day = now.day

        start = f"{last_year}-{month:02d}-01"
        end = f"{last_year}-{month:02d}-28"

        memories = supabase_admin.table("memories") \
            .select("title, description, memory_date, location") \
            .eq("relationship_id", relationship_id) \
            .eq("visibility", "shared") \
            .gte("memory_date", start) \
            .lte("memory_date", end) \
            .execute()

        if not memories.data:
            return f"No memories found from {last_year} around this time."

        lines = [f"- {m['memory_date']}: {m['title']} — {m.get('description', '')[:100]}"
                 for m in memories.data]
        return f"Around this time in {last_year}:\n" + "\n".join(lines)
    except Exception:
        return ""
