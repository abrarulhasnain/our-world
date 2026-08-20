from datetime import datetime, timezone, date, timedelta
from typing import List, Optional
from fastapi import HTTPException
from app.db.client import supabase_admin
from app.schemas.calendar import (
    CalendarEventCreate, CalendarEventUpdate,
    ImportantDateCreate, CountdownCreate, TogetherSinceUpdate
)

XP_VALUES = {
    "event_created": 3,
    "countdown_created": 2,
}


class CalendarService:

    def _add_xp(self, user_id: str, relationship_id: str, action: str, ref_id: str = None):
        amount = XP_VALUES.get(action, 0)
        if amount == 0:
            return
        supabase_admin.table("xp_transactions").insert({
            "relationship_id": relationship_id,
            "user_id": user_id,
            "amount": amount,
            "action_type": action,
            "reference_id": ref_id,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()

    # ─── Calendar Events ───────────────────────────────────────────────────

    def create_event(
        self, user_id: str, relationship_id: str, data: CalendarEventCreate
    ) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = supabase_admin.table("calendar_events").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "title": data.title,
            "description": data.description,
            "start_at": data.start_at.isoformat(),
            "end_at": data.end_at.isoformat() if data.end_at else None,
            "all_day": data.all_day,
            "location": data.location,
            "category": data.category,
            "recurrence_rule": data.recurrence_rule,
            "color": data.color,
            "created_at": now,
            "updated_at": now,
        }).execute()
        if not result.data:
            raise HTTPException(status_code=500, detail="Failed to create event.")
        self._add_xp(user_id, relationship_id, "event_created", result.data[0]["id"])
        return result.data[0]

    def get_events(
        self,
        relationship_id: str,
        date_from: str = None,
        date_to: str = None,
        category: str = None,
    ) -> List[dict]:
        query = (
            supabase_admin.table("calendar_events")
            .select("*")
            .eq("relationship_id", relationship_id)
            .is_("deleted_at", "null")
            .order("start_at")
        )
        if date_from:
            query = query.gte("start_at", date_from)
        if date_to:
            query = query.lte("start_at", date_to)
        if category:
            query = query.eq("category", category)
        result = query.execute()
        return result.data or []

    def get_event(self, event_id: str, relationship_id: str) -> dict:
        try:
            result = (
                supabase_admin.table("calendar_events")
                .select("*")
                .eq("id", event_id)
                .eq("relationship_id", relationship_id)
                .is_("deleted_at", "null")
                .maybe_single()
                .execute()
            )
        except Exception:
            raise HTTPException(status_code=404, detail="Event not found.")
        if not result or not result.data:
            raise HTTPException(status_code=404, detail="Event not found.")
        return result.data

    def update_event(
        self, event_id: str, relationship_id: str, data: CalendarEventUpdate
    ) -> dict:
        payload = {"updated_at": datetime.now(timezone.utc).isoformat()}
        if data.title is not None:
            payload["title"] = data.title
        if data.description is not None:
            payload["description"] = data.description
        if data.start_at is not None:
            payload["start_at"] = data.start_at.isoformat()
        if data.end_at is not None:
            payload["end_at"] = data.end_at.isoformat()
        if data.all_day is not None:
            payload["all_day"] = data.all_day
        if data.location is not None:
            payload["location"] = data.location
        if data.category is not None:
            payload["category"] = data.category
        if data.color is not None:
            payload["color"] = data.color
        result = (
            supabase_admin.table("calendar_events")
            .update(payload)
            .eq("id", event_id)
            .eq("relationship_id", relationship_id)
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="Event not found.")
        return result.data[0]

    def delete_event(self, event_id: str, relationship_id: str):
        supabase_admin.table("calendar_events").update(
            {"deleted_at": datetime.now(timezone.utc).isoformat()}
        ).eq("id", event_id).eq("relationship_id", relationship_id).execute()

    # ─── Important Dates ───────────────────────────────────────────────────

    def create_important_date(
        self, user_id: str, relationship_id: str, data: ImportantDateCreate
    ) -> dict:
        result = supabase_admin.table("important_dates").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "title": data.title,
            "description": data.description,
            "date": data.date.isoformat(),
            "category": data.category,
            "is_recurring": data.is_recurring,
            "memory_id": data.memory_id,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        return result.data[0]

    def get_important_dates(self, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("important_dates")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("date")
            .execute()
        )
        today = date.today()
        dates = result.data or []
        for d in dates:
            event_date = date.fromisoformat(d["date"])
            if d.get("is_recurring"):
                next_occurrence = event_date.replace(year=today.year)
                if next_occurrence < today:
                    next_occurrence = next_occurrence.replace(year=today.year + 1)
                d["days_until"] = (next_occurrence - today).days
                d["next_occurrence"] = next_occurrence.isoformat()
            else:
                d["days_until"] = (event_date - today).days
        return dates

    def delete_important_date(self, date_id: str, relationship_id: str):
        supabase_admin.table("important_dates").delete().eq(
            "id", date_id
        ).eq("relationship_id", relationship_id).execute()

    # ─── Countdowns ────────────────────────────────────────────────────────

    def create_countdown(
        self, user_id: str, relationship_id: str, data: CountdownCreate
    ) -> dict:
        if data.target_date <= datetime.now(timezone.utc):
            raise HTTPException(
                status_code=400,
                detail="Target date must be in the future."
            )
        result = supabase_admin.table("countdowns").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "title": data.title,
            "target_date": data.target_date.isoformat(),
            "category": data.category,
            "is_recurring": data.is_recurring,
            "emoji": data.emoji,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        self._add_xp(user_id, relationship_id, "countdown_created",
                     result.data[0]["id"])
        return result.data[0]

    def get_countdowns(self, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("countdowns")
            .select("*")
            .eq("relationship_id", relationship_id)
            .is_("deleted_at", "null")
            .order("target_date")
            .execute()
        )
        now = datetime.now(timezone.utc)
        countdowns = []
        for c in result.data or []:
            target = datetime.fromisoformat(c["target_date"].replace("Z", "+00:00"))
            diff = target - now
            total_seconds = int(diff.total_seconds())
            if total_seconds < 0:
                c["days_remaining"] = 0
                c["hours_remaining"] = 0
                c["expired"] = True
            else:
                c["days_remaining"] = diff.days
                c["hours_remaining"] = total_seconds // 3600
                c["expired"] = False
            countdowns.append(c)
        return countdowns

    def delete_countdown(self, countdown_id: str, relationship_id: str):
        supabase_admin.table("countdowns").update(
            {"deleted_at": datetime.now(timezone.utc).isoformat()}
        ).eq("id", countdown_id).eq("relationship_id", relationship_id).execute()

    # ─── Time Tracker ──────────────────────────────────────────────────────

    def get_time_together(self, relationship_id: str) -> dict:
        try:
            settings = (
                supabase_admin.table("relationship_settings")
                .select("together_since")
                .eq("relationship_id", relationship_id)
                .maybe_single()
                .execute()
            )
        except Exception:
            return {"together_since": None}

        if not settings or not settings.data or not settings.data.get("together_since"):
            return {"together_since": None, "message": "Set your together since date first."}

        together_since = date.fromisoformat(settings.data["together_since"])
        today = date.today()
        delta = today - together_since

        total_days = delta.days
        years = total_days // 365
        remaining_after_years = total_days % 365
        months = remaining_after_years // 30
        days = remaining_after_years % 30
        total_hours = total_days * 24
        total_minutes = total_hours * 60

        # Next milestones
        milestones = [100, 200, 365, 500, 730, 1000, 1500, 2000]
        next_milestone = None
        for m in milestones:
            if total_days < m:
                next_milestone = {
                    "days": m,
                    "date": (together_since + timedelta(days=m)).isoformat(),
                    "days_remaining": m - total_days,
                }
                break

        return {
            "together_since": settings.data["together_since"],
            "total_days": total_days,
            "total_hours": total_hours,
            "total_minutes": total_minutes,
            "years": years,
            "months": months,
            "days": days,
            "next_milestone": next_milestone,
            "formatted": f"{years} years, {months} months, {days} days" if years > 0
                         else f"{months} months, {days} days" if months > 0
                         else f"{total_days} days",
        }

    def set_together_since(self, relationship_id: str, data: TogetherSinceUpdate) -> dict:
        result = (
            supabase_admin.table("relationship_settings")
            .update({
                "together_since": data.together_since.isoformat(),
                "updated_at": datetime.now(timezone.utc).isoformat(),
            })
            .eq("relationship_id", relationship_id)
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="Relationship settings not found.")
        return result.data[0]

    # ─── Our Month View ────────────────────────────────────────────────────

    def get_month_view(self, relationship_id: str, year: int, month: int) -> dict:
        month_str = f"{year}-{month:02d}"
        date_from = f"{month_str}-01"
        date_to = f"{month_str}-31"

        # Calendar events
        events = self.get_events(relationship_id, date_from, date_to)

        # Important dates this month
        important = (
            supabase_admin.table("important_dates")
            .select("*")
            .eq("relationship_id", relationship_id)
            .execute()
        )
        month_important = []
        for d in important.data or []:
            event_date = date.fromisoformat(d["date"])
            if event_date.month == month:
                month_important.append(d)

        # Memories this month
        memories = (
            supabase_admin.table("memories")
            .select("id, title, memory_date, visibility, memory_type")
            .eq("relationship_id", relationship_id)
            .gte("memory_date", date_from)
            .lte("memory_date", date_to)
            .is_("deleted_at", "null")
            .order("memory_date")
            .execute()
        )

        # Treats due this month
        treats = (
            supabase_admin.table("treats")
            .select("*")
            .eq("relationship_id", relationship_id)
            .gte("due_date", date_from)
            .lte("due_date", date_to)
            .in_("status", ["owed", "planned"])
            .execute()
        )

        return {
            "month": month_str,
            "events": events,
            "important_dates": month_important,
            "memories": memories.data or [],
            "treats": treats.data or [],
            "total_items": (
                len(events) +
                len(month_important) +
                len(memories.data or []) +
                len(treats.data or [])
            ),
        }

    # ─── On This Day ───────────────────────────────────────────────────────

    def get_on_this_day(self, relationship_id: str) -> dict:
        today = date.today()
        month_day = f"-{today.month:02d}-{today.day:02d}"

        # Memories on this day
        memories = (
            supabase_admin.table("memories")
            .select("*")
            .eq("relationship_id", relationship_id)
            .like("memory_date", f"%{month_day}")
            .is_("deleted_at", "null")
            .execute()
        )
        past_memories = [
            m for m in (memories.data or [])
            if m["memory_date"] != today.isoformat()
        ]

        # Important dates on this day
        important = (
            supabase_admin.table("important_dates")
            .select("*")
            .eq("relationship_id", relationship_id)
            .execute()
        )
        today_important = []
        for d in important.data or []:
            event_date = date.fromisoformat(d["date"])
            if event_date.month == today.month and event_date.day == today.day:
                years_ago = today.year - event_date.year
                d["years_ago"] = years_ago
                today_important.append(d)

        return {
            "date": today.isoformat(),
            "memories": past_memories,
            "important_dates": today_important,
            "has_content": bool(past_memories or today_important),
        }

    # ─── Year in Review ────────────────────────────────────────────────────

    def get_year_review(self, relationship_id: str, year: int) -> dict:
        year_from = f"{year}-01-01"
        year_to = f"{year}-12-31"

        memories = (
            supabase_admin.table("memories")
            .select("id, memory_date, memory_type")
            .eq("relationship_id", relationship_id)
            .gte("memory_date", year_from)
            .lte("memory_date", year_to)
            .is_("deleted_at", "null")
            .execute()
        )

        treats = (
            supabase_admin.table("treats")
            .select("id, completed_at, title")
            .eq("relationship_id", relationship_id)
            .eq("status", "completed")
            .gte("completed_at", year_from)
            .execute()
        )

        checkins = (
            supabase_admin.table("checkins")
            .select("id, checkin_date")
            .eq("relationship_id", relationship_id)
            .gte("checkin_date", year_from)
            .lte("checkin_date", year_to)
            .execute()
        )

        affection = (
            supabase_admin.table("affection_debts")
            .select("id, affection_type, created_at")
            .eq("relationship_id", relationship_id)
            .gte("created_at", year_from)
            .execute()
        )

        xp = (
            supabase_admin.table("xp_transactions")
            .select("amount")
            .eq("relationship_id", relationship_id)
            .gte("created_at", year_from)
            .execute()
        )

        memories_data = memories.data or []
        monthly_memories = {}
        for m in memories_data:
            month = m["memory_date"][:7]
            monthly_memories[month] = monthly_memories.get(month, 0) + 1

        best_month = max(monthly_memories, key=monthly_memories.get) if monthly_memories else None
        total_xp = sum(t["amount"] for t in (xp.data or []))
        affection_data = affection.data or []

        return {
            "year": year,
            "total_memories": len(memories_data),
            "total_treats_completed": len(treats.data or []),
            "total_checkins": len(checkins.data or []),
            "total_kisses": len([a for a in affection_data if a["affection_type"] == "kiss"]),
            "total_hugs": len([a for a in affection_data if a["affection_type"] == "hug"]),
            "total_xp": total_xp,
            "best_month": best_month,
            "monthly_memories": monthly_memories,
        }


calendar_service = CalendarService()
