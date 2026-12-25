from datetime import datetime, timezone
from typing import List, Optional
from decimal import Decimal
from fastapi import HTTPException
from app.db.client import supabase_admin
from app.schemas.future_plans import (
    FuturePlanCreate, FuturePlanUpdate, SavingsGoalCreate,
    SavingsUpdate, MapPinCreate, MapPinUpdate,
    FiveYearPlanCreate, FiveYearPlanUpdate,
    PromiseCreate, FutureLetterCreate, FutureMilestoneCreate
)

XP_VALUES = {
    "plan_created": 8,
    "plan_completed": 15,
    "savings_goal_reached": 20,
    "milestone_completed": 12,
    "letter_written": 8,
    "promise_added": 5,
}


class FuturePlansService:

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

    def _get_partner_id(self, user_id: str, relationship_id: str) -> str:
        members = (
            supabase_admin.table("relationship_members")
            .select("user_id")
            .eq("relationship_id", relationship_id)
            .neq("user_id", user_id)
            .maybe_single()
            .execute()
        )
        if not members or not members.data:
            raise HTTPException(status_code=404, detail="Partner not found.")
        return members.data["user_id"]

    # ─── Future Plans ──────────────────────────────────────────────────────

    def create_plan(
        self, user_id: str, relationship_id: str, data: FuturePlanCreate, award_xp: bool = True
    ) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        payload = {
            "relationship_id": relationship_id,
            "created_by": user_id,
            "title": data.title,
            "description": data.description,
            "category": data.category,
            "status": data.status,
            "estimated_cost": float(data.estimated_cost) if data.estimated_cost else None,
            "currency": data.currency,
            "priority": data.priority,
            "planned_date": data.planned_date.isoformat() if data.planned_date else None,
            "best_travel_time": data.best_travel_time,
            "location": data.location,
            "why_we_want_this": data.why_we_want_this,
            "created_at": now,
            "updated_at": now,
        }
        result = supabase_admin.table("future_plans").insert(payload).execute()
        if not result.data:
            raise HTTPException(status_code=500, detail="Failed to create plan.")
        if award_xp:
            self._add_xp(user_id, relationship_id, "plan_created", result.data[0]["id"])
        return result.data[0]

    def get_plans(
        self,
        relationship_id: str,
        category: str = None,
        status: str = None,
    ) -> List[dict]:
        query = (
            supabase_admin.table("future_plans")
            .select("*")
            .eq("relationship_id", relationship_id)
            .is_("deleted_at", "null")
            .order("priority", desc=True)
            .order("created_at", desc=True)
        )
        if category:
            query = query.eq("category", category)
        if status:
            query = query.eq("status", status)
        result = query.execute()
        return result.data or []

    def get_plan(self, plan_id: str, relationship_id: str) -> dict:
        try:
            result = (
                supabase_admin.table("future_plans")
                .select("*")
                .eq("id", plan_id)
                .eq("relationship_id", relationship_id)
                .is_("deleted_at", "null")
                .maybe_single()
                .execute()
            )
        except Exception:
            raise HTTPException(status_code=404, detail="Plan not found.")
        if not result or not result.data:
            raise HTTPException(status_code=404, detail="Plan not found.")
        return result.data

    def update_plan(
        self, user_id: str, plan_id: str, relationship_id: str, data: FuturePlanUpdate
    ) -> dict:
        plan = self.get_plan(plan_id, relationship_id)
        now = datetime.now(timezone.utc).isoformat()
        payload = {"updated_at": now}
        if data.title is not None:
            payload["title"] = data.title
        if data.description is not None:
            payload["description"] = data.description
        if data.status is not None:
            payload["status"] = data.status
            if data.status == "completed":
                payload["completed_at"] = now
                self._add_xp(user_id, relationship_id, "plan_completed", plan_id)
        if data.estimated_cost is not None:
            payload["estimated_cost"] = float(data.estimated_cost)
        if data.currency is not None:
            payload["currency"] = data.currency
        if data.priority is not None:
            payload["priority"] = data.priority
        if data.planned_date is not None:
            payload["planned_date"] = data.planned_date.isoformat()
        if data.best_travel_time is not None:
            payload["best_travel_time"] = data.best_travel_time
        if data.location is not None:
            payload["location"] = data.location
        if data.why_we_want_this is not None:
            payload["why_we_want_this"] = data.why_we_want_this
        result = (
            supabase_admin.table("future_plans")
            .update(payload)
            .eq("id", plan_id)
            .execute()
        )
        return result.data[0]

    def delete_plan(self, plan_id: str, relationship_id: str):
        supabase_admin.table("future_plans").update(
            {"deleted_at": datetime.now(timezone.utc).isoformat()}
        ).eq("id", plan_id).eq("relationship_id", relationship_id).execute()

    # ─── Savings Goals ─────────────────────────────────────────────────────

    def create_savings_goal(
        self, user_id: str, relationship_id: str, data: SavingsGoalCreate
    ) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = supabase_admin.table("savings_goals").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "future_plan_id": data.future_plan_id,
            "title": data.title,
            "target_amount": float(data.target_amount),
            "saved_amount": float(data.saved_amount),
            "currency": data.currency,
            "deadline": data.deadline.isoformat() if data.deadline else None,
            "created_at": now,
            "updated_at": now,
        }).execute()
        return result.data[0]

    def update_savings(
        self, user_id: str, goal_id: str, relationship_id: str, data: SavingsUpdate
    ) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = (
            supabase_admin.table("savings_goals")
            .update({
                "saved_amount": float(data.saved_amount),
                "updated_at": now,
            })
            .eq("id", goal_id)
            .eq("relationship_id", relationship_id)
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="Savings goal not found.")
        goal = result.data[0]
        if float(data.saved_amount) >= goal["target_amount"]:
            self._add_xp(user_id, relationship_id, "savings_goal_reached", goal_id)
        return goal

    def get_savings_goals(self, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("savings_goals")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("created_at", desc=True)
            .execute()
        )
        goals = result.data or []
        for goal in goals:
            target = goal["target_amount"]
            saved = goal["saved_amount"]
            goal["progress_percent"] = round((saved / target * 100) if target > 0 else 0, 1)
        return goals

    # ─── Dream Map Pins ────────────────────────────────────────────────────

    def create_pin(
        self, user_id: str, relationship_id: str, data: MapPinCreate
    ) -> dict:
        result = supabase_admin.table("dream_map_pins").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "future_plan_id": data.future_plan_id,
            "place_name": data.place_name,
            "map_type": data.map_type,
            "x_percent": data.x_percent,
            "y_percent": data.y_percent,
            "pin_type": data.pin_type,
            "note": data.note,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        return result.data[0]

    def get_pins(
        self, relationship_id: str, map_type: str = None
    ) -> List[dict]:
        query = (
            supabase_admin.table("dream_map_pins")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("created_at")
        )
        if map_type:
            query = query.eq("map_type", map_type)
        result = query.execute()
        return result.data or []

    def update_pin(self, pin_id: str, relationship_id: str, data: MapPinUpdate) -> dict:
        payload = {}
        if data.pin_type is not None:
            payload["pin_type"] = data.pin_type
        if data.note is not None:
            payload["note"] = data.note
        if data.x_percent is not None:
            payload["x_percent"] = data.x_percent
        if data.y_percent is not None:
            payload["y_percent"] = data.y_percent
        result = (
            supabase_admin.table("dream_map_pins")
            .update(payload)
            .eq("id", pin_id)
            .eq("relationship_id", relationship_id)
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="Pin not found.")
        return result.data[0]

    def delete_pin(self, pin_id: str, relationship_id: str):
        supabase_admin.table("dream_map_pins").delete().eq(
            "id", pin_id
        ).eq("relationship_id", relationship_id).execute()

    # ─── 5 Year Plan ───────────────────────────────────────────────────────

    def create_five_year_entry(
        self, user_id: str, relationship_id: str, data: FiveYearPlanCreate
    ) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = supabase_admin.table("five_year_plan").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "year_number": data.year_number,
            "title": data.title,
            "description": data.description,
            "status": "pending",
            "created_at": now,
            "updated_at": now,
        }).execute()
        return result.data[0]

    def get_five_year_plan(self, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("five_year_plan")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("year_number")
            .order("created_at")
            .execute()
        )
        grouped = {1: [], 2: [], 3: [], 4: [], 5: []}
        for item in result.data or []:
            year = item["year_number"]
            if year in grouped:
                grouped[year].append(item)
        return [{"year": k, "items": v} for k, v in grouped.items()]

    def update_five_year_entry(
        self, entry_id: str, relationship_id: str, data: FiveYearPlanUpdate
    ) -> dict:
        payload = {"updated_at": datetime.now(timezone.utc).isoformat()}
        if data.title is not None:
            payload["title"] = data.title
        if data.description is not None:
            payload["description"] = data.description
        if data.status is not None:
            payload["status"] = data.status
        result = (
            supabase_admin.table("five_year_plan")
            .update(payload)
            .eq("id", entry_id)
            .eq("relationship_id", relationship_id)
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="Entry not found.")
        return result.data[0]

    # ─── Promises ──────────────────────────────────────────────────────────

    def create_promise(
        self, user_id: str, relationship_id: str, data: PromiseCreate, award_xp: bool = True
    ) -> dict:
        result = supabase_admin.table("future_promises").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "recipient_id": data.recipient_id,
            "condition": data.condition,
            "promise": data.promise,
            "status": "pending",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        if award_xp:
            self._add_xp(user_id, relationship_id, "promise_added", result.data[0]["id"])
        return result.data[0]

    def get_promises(self, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("future_promises")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("created_at", desc=True)
            .execute()
        )
        return result.data or []

    def fulfill_promise(self, user_id: str, promise_id: str, relationship_id: str) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = (
            supabase_admin.table("future_promises")
            .update({"status": "fulfilled", "fulfilled_at": now})
            .eq("id", promise_id)
            .eq("relationship_id", relationship_id)
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="Promise not found.")
        return result.data[0]

    # ─── Future Letters ────────────────────────────────────────────────────

    def create_letter(
        self, user_id: str, relationship_id: str, data: FutureLetterCreate
    ) -> dict:
        if data.unlock_at <= datetime.now(timezone.utc):
            raise HTTPException(
                status_code=400,
                detail="Unlock date must be in the future."
            )
        result = supabase_admin.table("future_letters").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "title": data.title,
            "content": data.content,
            "unlock_at": data.unlock_at.isoformat(),
            "status": "sealed",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        self._add_xp(user_id, relationship_id, "letter_written", result.data[0]["id"])
        return result.data[0]

    def get_letters(self, user_id: str, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("future_letters")
            .select("*")
            .eq("relationship_id", relationship_id)
            .is_("deleted_at", "null")
            .order("unlock_at")
            .execute()
        )
        now = datetime.now(timezone.utc).isoformat()
        letters = []
        for letter in result.data or []:
            if letter["unlock_at"] <= now and letter["status"] == "sealed":
                supabase_admin.table("future_letters").update(
                    {"status": "unlocked"}
                ).eq("id", letter["id"]).execute()
                letter["status"] = "unlocked"
            if letter["created_by"] == user_id:
                letters.append(letter)
            elif letter["status"] == "unlocked":
                letters.append(letter)
            else:
                letters.append({
                    "id": letter["id"],
                    "title": "Sealed Letter",
                    "unlock_at": letter["unlock_at"],
                    "status": "sealed",
                    "created_by": letter["created_by"],
                })
        return letters

    def delete_letter(self, user_id: str, letter_id: str):
        supabase_admin.table("future_letters").update(
            {"deleted_at": datetime.now(timezone.utc).isoformat()}
        ).eq("id", letter_id).eq("created_by", user_id).execute()

    # ─── Future Milestones ─────────────────────────────────────────────────

    def create_milestone(
        self, user_id: str, relationship_id: str, data: FutureMilestoneCreate
    ) -> dict:
        result = supabase_admin.table("future_milestones").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "title": data.title,
            "description": data.description,
            "status": "pending",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        return result.data[0]

    def get_milestones(self, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("future_milestones")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("status")
            .order("created_at")
            .execute()
        )
        return result.data or []

    def complete_milestone(
        self, user_id: str, milestone_id: str, relationship_id: str
    ) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = (
            supabase_admin.table("future_milestones")
            .update({"status": "completed", "completed_at": now})
            .eq("id", milestone_id)
            .eq("relationship_id", relationship_id)
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="Milestone not found.")
        self._add_xp(user_id, relationship_id, "milestone_completed", milestone_id)
        return result.data[0]

    def update_milestone_status(
        self, milestone_id: str, relationship_id: str, status: str
    ) -> dict:
        if status not in ("pending", "in_progress", "completed"):
            raise HTTPException(status_code=400, detail="Invalid status.")
        result = (
            supabase_admin.table("future_milestones")
            .update({"status": status})
            .eq("id", milestone_id)
            .eq("relationship_id", relationship_id)
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="Milestone not found.")
        return result.data[0]


future_plans_service = FuturePlansService()
