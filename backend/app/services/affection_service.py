import random
from datetime import datetime, timezone, date
from fastapi import HTTPException, status
from app.db.client import supabase_admin

# Random fines pool
FINE_OPTIONS = [
    "one coffee",
    "one ice cream",
    "a surprise gift",
    "cooking dinner",
    "a 10 minute massage",
    "buying your favorite snack",
    "writing a sweet note",
    "planning a surprise date",
    "one chocolate",
    "a handwritten letter",
]

XP_VALUES = {
    "kiss_sent": 5,
    "hug_sent": 5,
    "love_sent": 2,
    "rose_sent": 5,
    "compliment_sent": 5,
    "delivered_on_time": 5,
    "deadline_missed": -15,
}


class AffectionService:

    @staticmethod
    def _rows(response) -> list[dict]:
        """Normalize list and single-row PostgREST responses."""
        if response is None:
            return []
        data = response if isinstance(response, (dict, list)) else getattr(response, "data", None)
        if isinstance(data, list):
            return [row for row in data if isinstance(row, dict)]
        if isinstance(data, dict):
            return [data]
        return []

    @classmethod
    def _first_row(cls, response) -> dict | None:
        rows = cls._rows(response)
        return rows[0] if rows else None

    # ─── XP ────────────────────────────────────────────────────────────────

    def _add_xp(self, user_id: str, relationship_id: str, action_type: str, reference_id: str = None):
        amount = XP_VALUES.get(action_type, 0)
        if amount == 0:
            return
        supabase_admin.table("xp_transactions").insert({
            "relationship_id": relationship_id,
            "user_id": user_id,
            "amount": amount,
            "action_type": action_type,
            "reference_id": reference_id,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()

    # ─── Streak ────────────────────────────────────────────────────────────

    def _update_streak(self, user_id: str, relationship_id: str):
        today = date.today()
        try:
            existing = (
                supabase_admin.table("affection_streaks")
                .select("*")
                .eq("user_id", user_id)
                .eq("relationship_id", relationship_id)
                .maybe_single()
                .execute()
            )
        except Exception:
            existing = None

        now = datetime.now(timezone.utc).isoformat()

        if not existing or not existing.data:
            # First time — create streak record
            supabase_admin.table("affection_streaks").insert({
                "relationship_id": relationship_id,
                "user_id": user_id,
                "current_streak": 1,
                "longest_streak": 1,
                "last_activity_date": today.isoformat(),
                "updated_at": now,
            }).execute()
            return

        streak = existing.data
        last = streak.get("last_activity_date")

        if last:
            last_date = date.fromisoformat(last)
            diff = (today - last_date).days
            if diff == 0:
                # Already sent something today — no change
                return
            elif diff == 1:
                # Consecutive day — increase streak
                new_streak = streak["current_streak"] + 1
                longest = max(new_streak, streak["longest_streak"])
            else:
                # Streak broken
                new_streak = 1
                longest = streak["longest_streak"]
        else:
            new_streak = 1
            longest = 1

        supabase_admin.table("affection_streaks").update({
            "current_streak": new_streak,
            "longest_streak": longest,
            "last_activity_date": today.isoformat(),
            "updated_at": now,
        }).eq("user_id", user_id).eq("relationship_id", relationship_id).execute()

    # ─── Send affection ────────────────────────────────────────────────────

    def send_affection(
        self,
        sender_id: str,
        relationship_id: str,
        affection_type: str,
        quantity: int,
        message: str = None,
    ) -> dict:
        # Get partner
        members = (
            supabase_admin.table("relationship_members")
            .select("user_id")
            .eq("relationship_id", relationship_id)
            .neq("user_id", sender_id)
            .maybe_single()
            .execute()
        )
        if not members or not members.data:
            raise HTTPException(status_code=404, detail="Partner not found.")

        receiver_id = members.data["user_id"]
        now = datetime.now(timezone.utc).isoformat()

        if affection_type == "love":
            # Love = real-time only, no debt
            event = supabase_admin.table("love_events").insert({
                "relationship_id": relationship_id,
                "sender_id": sender_id,
                "receiver_id": receiver_id,
                "message": message,
                "created_at": now,
            }).execute()

            # XP for sender
            self._add_xp(sender_id, relationship_id, "love_sent",
                         event.data[0]["id"] if event.data else None)

            # Update streak
            self._update_streak(sender_id, relationship_id)

            return {
                "type": "love",
                "receiver_id": receiver_id,
                "message": message,
                "event_id": event.data[0]["id"] if event.data else None,
            }

        else:
            # Kiss, hug, rose, or compliment = create debt record
            debt = supabase_admin.table("affection_debts").insert({
                "relationship_id": relationship_id,
                "sender_id": sender_id,
                "receiver_id": receiver_id,
                "affection_type": affection_type,
                "quantity": quantity,
                "message": message,
                "status": "pending",
                "created_at": now,
            }).execute()

            if not debt.data:
                raise HTTPException(status_code=500, detail="Failed to create affection debt.")

            debt_id = debt.data[0]["id"]

            # XP for sender
            action = f"{affection_type}_sent"
            self._add_xp(sender_id, relationship_id, action, debt_id)

            # Update streak
            self._update_streak(sender_id, relationship_id)

            return debt.data[0]

    # ─── Set deadline ──────────────────────────────────────────────────────

    def set_deadline(self, user_id: str, debt_id: str, deadline: date) -> dict:
        # Only receiver can set deadline
        debt = (
            supabase_admin.table("affection_debts")
            .select("*")
            .eq("id", debt_id)
            .maybe_single()
            .execute()
        )
        if not debt or not debt.data:
            raise HTTPException(status_code=404, detail="Debt not found.")

        if debt.data["receiver_id"] != user_id:
            raise HTTPException(
                status_code=403,
                detail="Only the receiver can set the deadline.",
            )

        if debt.data["status"] != "pending":
            raise HTTPException(
                status_code=400,
                detail="Can only set deadline on pending debts.",
            )

        if deadline <= date.today():
            raise HTTPException(
                status_code=400,
                detail="Deadline must be in the future.",
            )

        updated = (
            supabase_admin.table("affection_debts")
            .update({"deadline": deadline.isoformat()})
            .eq("id", debt_id)
            .execute()
        )
        return updated.data[0]

    # ─── Mark delivered ────────────────────────────────────────────────────

    def mark_delivered(self, user_id: str, debt_id: str) -> dict:
        # Only receiver can mark as delivered
        debt = (
            supabase_admin.table("affection_debts")
            .select("*")
            .eq("id", debt_id)
            .maybe_single()
            .execute()
        )
        if not debt or not debt.data:
            raise HTTPException(status_code=404, detail="Debt not found.")

        if debt.data["receiver_id"] != user_id:
            raise HTTPException(
                status_code=403,
                detail="Only the receiver can mark as delivered.",
            )

        if debt.data["status"] not in ("pending", "missed"):
            raise HTTPException(
                status_code=400,
                detail="This debt is already delivered or fined.",
            )

        now = datetime.now(timezone.utc).isoformat()

        # Check if delivered on time
        deadline = debt.data.get("deadline")
        on_time = True
        if deadline:
            deadline_date = date.fromisoformat(deadline)
            on_time = date.today() <= deadline_date

        updated = (
            supabase_admin.table("affection_debts")
            .update({
                "status": "delivered",
                "delivered_at": now,
            })
            .eq("id", debt_id)
            .execute()
        )

        # XP for sender if delivered on time
        if on_time:
            self._add_xp(
                debt.data["sender_id"],
                debt.data["relationship_id"],
                "delivered_on_time",
                debt_id,
            )

        return updated.data[0]

    # ─── Charge fine ───────────────────────────────────────────────────────

    def charge_fine(self, user_id: str, debt_id: str, dare: str = None) -> dict:
        # Only receiver can charge fine
        debt = (
            supabase_admin.table("affection_debts")
            .select("*")
            .eq("id", debt_id)
            .maybe_single()
            .execute()
        )
        if not debt or not debt.data:
            raise HTTPException(status_code=404, detail="Debt not found.")

        if debt.data["receiver_id"] != user_id:
            raise HTTPException(
                status_code=403,
                detail="Only the receiver can charge a fine.",
            )

        if debt.data["status"] not in ("pending", "missed"):
            raise HTTPException(
                status_code=400,
                detail="Can only charge fine on pending or missed debts.",
            )

        # Check deadline has actually passed
        deadline = debt.data.get("deadline")
        if deadline:
            deadline_date = date.fromisoformat(deadline)
            if date.today() <= deadline_date:
                raise HTTPException(
                    status_code=400,
                    detail="Deadline has not passed yet.",
                )

        # Pick random fine
        fine_text = random.choice(FINE_OPTIONS)
        now = datetime.now(timezone.utc).isoformat()

        updated = (
            supabase_admin.table("affection_debts")
            .update({
                "status": "fined",
                "fine_text": fine_text,
                "fined_at": now,
                "dare": dare,
            })
            .eq("id", debt_id)
            .execute()
        )

        # XP penalty for sender
        self._add_xp(
            debt.data["sender_id"],
            debt.data["relationship_id"],
            "deadline_missed",
            debt_id,
        )

        return {
            "debt": updated.data[0],
            "fine": fine_text,
            "dare": dare,
        }

    # ─── Get debts ─────────────────────────────────────────────────────────

    def get_debts(self, user_id: str, relationship_id: str) -> dict:
        # Debts others owe me (I am receiver)
        owed_to_me = (
            supabase_admin.table("affection_debts")
            .select("*")
            .eq("relationship_id", relationship_id)
            .eq("receiver_id", user_id)
            .in_("status", ["pending", "missed", "fined"])
            .order("created_at", desc=True)
            .execute()
        )

        # Debts I owe others (I am sender)
        i_owe = (
            supabase_admin.table("affection_debts")
            .select("*")
            .eq("relationship_id", relationship_id)
            .eq("sender_id", user_id)
            .in_("status", ["pending", "missed", "fined"])
            .order("created_at", desc=True)
            .execute()
        )

        owed_to_me_rows = self._rows(owed_to_me)
        i_owe_rows = self._rows(i_owe)

        # Check and update missed deadlines
        today = date.today().isoformat()
        for debt in owed_to_me_rows + i_owe_rows:
            if (
                debt.get("status") == "pending"
                and debt.get("deadline")
                and debt["deadline"] < today
            ):
                supabase_admin.table("affection_debts").update(
                    {"status": "missed"}
                ).eq("id", debt["id"]).execute()
                debt["status"] = "missed"

        return {
            "owed_to_me": owed_to_me_rows,
            "i_owe": i_owe_rows,
        }

    # ─── Get stats ─────────────────────────────────────────────────────────

    def get_stats(self, user_id: str, relationship_id: str, month: str = None) -> dict:
        # Build date filter for monthly stats
        def build_query(table, filters: dict):
            q = supabase_admin.table(table).select("*").eq("relationship_id", relationship_id)
            for k, v in filters.items():
                q = q.eq(k, v)
            if month:
                q = q.gte("created_at", f"{month}-01").lt("created_at", f"{month}-32")
            return q.execute()

        kisses_sent = build_query("affection_debts", {"sender_id": user_id, "affection_type": "kiss"})
        kisses_received = build_query("affection_debts", {"receiver_id": user_id, "affection_type": "kiss"})
        hugs_sent = build_query("affection_debts", {"sender_id": user_id, "affection_type": "hug"})
        hugs_received = build_query("affection_debts", {"receiver_id": user_id, "affection_type": "hug"})
        roses_sent = build_query("affection_debts", {"sender_id": user_id, "affection_type": "rose"})
        roses_received = build_query("affection_debts", {"receiver_id": user_id, "affection_type": "rose"})
        compliments_sent = build_query("affection_debts", {"sender_id": user_id, "affection_type": "compliment"})
        compliments_received = build_query("affection_debts", {"receiver_id": user_id, "affection_type": "compliment"})
        loves_sent = build_query("love_events", {"sender_id": user_id})
        loves_received = build_query("love_events", {"receiver_id": user_id})

        delivered = (
            supabase_admin.table("affection_debts")
            .select("*")
            .eq("relationship_id", relationship_id)
            .eq("sender_id", user_id)
            .eq("status", "delivered")
            .execute()
        )
        missed = (
            supabase_admin.table("affection_debts")
            .select("*")
            .eq("relationship_id", relationship_id)
            .eq("sender_id", user_id)
            .in_("status", ["missed", "fined"])
            .execute()
        )

        # Total XP
        xp = (
            supabase_admin.table("xp_transactions")
            .select("amount")
            .eq("relationship_id", relationship_id)
            .eq("user_id", user_id)
            .execute()
        )
        total_xp = sum(row.get("amount", 0) or 0 for row in self._rows(xp))

        # Streak. PostgREST clients may return a dict, a one-item list, or None.
        try:
            streak = (
                supabase_admin.table("affection_streaks")
                .select("*")
                .eq("user_id", user_id)
                .eq("relationship_id", relationship_id)
                .maybe_single()
                .execute()
            )
            streak_data = self._first_row(streak) or {}
        except Exception:
            streak_data = {}

        return {
            "kisses_sent": len(self._rows(kisses_sent)),
            "kisses_received": len(self._rows(kisses_received)),
            "hugs_sent": len(self._rows(hugs_sent)),
            "hugs_received": len(self._rows(hugs_received)),
            "roses_sent": len(self._rows(roses_sent)),
            "roses_received": len(self._rows(roses_received)),
            "compliments_sent": len(self._rows(compliments_sent)),
            "compliments_received": len(self._rows(compliments_received)),
            "loves_sent": len(self._rows(loves_sent)),
            "loves_received": len(self._rows(loves_received)),
            "delivered_on_time": len(self._rows(delivered)),
            "missed": len(self._rows(missed)),
            "total_xp": total_xp,
            "current_streak": streak_data.get("current_streak", 0) or 0,
            "longest_streak": streak_data.get("longest_streak", 0) or 0,
        }

    # ─── Get streak ────────────────────────────────────────────────────────

    def get_streak(self, user_id: str, relationship_id: str) -> dict:
        try:
            streak = (
                supabase_admin.table("affection_streaks")
                .select("*")
                .eq("user_id", user_id)
                .eq("relationship_id", relationship_id)
                .maybe_single()
                .execute()
            )
            return self._first_row(streak) or {
                "current_streak": 0,
                "longest_streak": 0,
                "last_activity_date": None,
            }
        except Exception:
            return {"current_streak": 0, "longest_streak": 0, "last_activity_date": None}


affection_service = AffectionService()
