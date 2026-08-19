import random
from datetime import datetime, timezone, date
from typing import List, Optional
from decimal import Decimal
from fastapi import HTTPException
from app.db.client import supabase_admin
from app.schemas.treats import (
    TreatCreate, TreatUpdate, WishlistCreate,
    GiftCreate, GiftUpdate, SurpriseRequest
)

DEFAULT_TREATS = [
    "Ice cream", "Coffee", "Chocolate", "Your favorite dessert",
    "A surprise snack", "Juice of your choice", "Pizza night",
    "Chips and your favorite drink", "A homemade meal",
    "Cake slice", "Bubble tea", "Biryani", "Gol gappay",
    "Chaat", "Your favorite fast food", "Mithai",
]

XP_VALUES = {
    "treat_completed": 8,
    "gift_given": 10,
    "spontaneous_treat": 6,
}


class TreatsService:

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

    # ─── Treats ────────────────────────────────────────────────────────────

    def create_treat(
        self, user_id: str, relationship_id: str, data: TreatCreate
    ) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = supabase_admin.table("treats").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "owed_by": data.owed_by,
            "owed_to": data.owed_to,
            "title": data.title,
            "description": data.description,
            "status": "owed",
            "due_date": data.due_date.isoformat() if data.due_date else None,
            "is_spontaneous": data.is_spontaneous,
            "created_at": now,
            "updated_at": now,
        }).execute()
        if not result.data:
            raise HTTPException(status_code=500, detail="Failed to create treat.")
        if data.is_spontaneous:
            self._add_xp(user_id, relationship_id, "spontaneous_treat", result.data[0]["id"])
        return result.data[0]

    def get_treats(
        self,
        relationship_id: str,
        status: str = None,
        user_id: str = None,
    ) -> List[dict]:
        query = (
            supabase_admin.table("treats")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("created_at", desc=True)
        )
        if status:
            query = query.eq("status", status)
        result = query.execute()
        return result.data or []

    def update_treat(
        self, treat_id: str, relationship_id: str, data: TreatUpdate
    ) -> dict:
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
        if data.due_date is not None:
            payload["due_date"] = data.due_date.isoformat()
        result = (
            supabase_admin.table("treats")
            .update(payload)
            .eq("id", treat_id)
            .eq("relationship_id", relationship_id)
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="Treat not found.")
        return result.data[0]

    def complete_treat(
        self, user_id: str, treat_id: str, relationship_id: str
    ) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = (
            supabase_admin.table("treats")
            .update({
                "status": "completed",
                "completed_at": now,
                "updated_at": now,
            })
            .eq("id", treat_id)
            .eq("relationship_id", relationship_id)
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="Treat not found.")
        self._add_xp(user_id, relationship_id, "treat_completed", treat_id)
        return result.data[0]

    def delete_treat(self, treat_id: str, relationship_id: str):
        supabase_admin.table("treats").update(
            {"status": "cancelled"}
        ).eq("id", treat_id).eq("relationship_id", relationship_id).execute()

    # ─── Random Treat Generator ────────────────────────────────────────────

    def generate_random_treat(
        self, user_id: str, relationship_id: str, target_user_id: str
    ) -> dict:
        wishlist = (
            supabase_admin.table("treat_wishlist")
            .select("title")
            .eq("relationship_id", relationship_id)
            .eq("created_by", target_user_id)
            .eq("status", "active")
            .execute()
        )
        if wishlist.data:
            treat_title = random.choice(wishlist.data)["title"]
        else:
            treat_title = random.choice(DEFAULT_TREATS)
        return {
            "suggested_treat": treat_title,
            "owed_by": user_id,
            "owed_to": target_user_id,
            "from_wishlist": bool(wishlist.data),
        }

    # ─── Surprise Me ───────────────────────────────────────────────────────

    def surprise_partner(
        self, user_id: str, relationship_id: str, target_user_id: str
    ) -> dict:
        wishlist = (
            supabase_admin.table("treat_wishlist")
            .select("*")
            .eq("relationship_id", relationship_id)
            .eq("created_by", target_user_id)
            .eq("status", "active")
            .execute()
        )
        if wishlist.data:
            chosen = random.choice(wishlist.data)
            treat_title = chosen["title"]
            from_wishlist = True
        else:
            treat_title = random.choice(DEFAULT_TREATS)
            from_wishlist = False

        now = datetime.now(timezone.utc).isoformat()
        result = supabase_admin.table("treats").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "owed_by": user_id,
            "owed_to": target_user_id,
            "title": treat_title,
            "description": "A surprise treat just for you!",
            "status": "owed",
            "is_spontaneous": True,
            "created_at": now,
            "updated_at": now,
        }).execute()

        self._add_xp(user_id, relationship_id, "spontaneous_treat",
                     result.data[0]["id"] if result.data else None)

        return {
            "treat": result.data[0] if result.data else None,
            "from_wishlist": from_wishlist,
            "message": f"You surprised your partner with: {treat_title}",
        }

    # ─── Treat Wishlist ────────────────────────────────────────────────────

    def create_wishlist_item(
        self, user_id: str, relationship_id: str, data: WishlistCreate
    ) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = supabase_admin.table("treat_wishlist").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "title": data.title,
            "description": data.description,
            "priority": data.priority,
            "status": "active",
            "created_at": now,
            "updated_at": now,
        }).execute()
        return result.data[0]

    def get_wishlist(
        self, relationship_id: str, user_id: str = None
    ) -> List[dict]:
        query = (
            supabase_admin.table("treat_wishlist")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("priority", desc=True)
            .order("created_at", desc=True)
        )
        if user_id:
            query = query.eq("created_by", user_id)
        result = query.execute()
        return result.data or []

    def update_wishlist_item(
        self, item_id: str, relationship_id: str, status: str
    ) -> dict:
        if status not in ("active", "fulfilled", "archived"):
            raise HTTPException(status_code=400, detail="Invalid status.")
        result = (
            supabase_admin.table("treat_wishlist")
            .update({
                "status": status,
                "updated_at": datetime.now(timezone.utc).isoformat(),
            })
            .eq("id", item_id)
            .eq("relationship_id", relationship_id)
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="Wishlist item not found.")
        return result.data[0]

    def delete_wishlist_item(self, item_id: str, user_id: str):
        supabase_admin.table("treat_wishlist").delete().eq(
            "id", item_id
        ).eq("created_by", user_id).execute()

    # ─── Treat Calendar ────────────────────────────────────────────────────

    def get_treat_calendar(
        self, relationship_id: str, month: str = None
    ) -> List[dict]:
        query = (
            supabase_admin.table("treats")
            .select("*")
            .eq("relationship_id", relationship_id)
            .in_("status", ["owed", "planned"])
            .not_.is_("due_date", "null")
            .order("due_date")
        )
        if month:
            query = query.gte("due_date", f"{month}-01").lte("due_date", f"{month}-31")
        result = query.execute()
        return result.data or []

    # ─── Treat Stats ───────────────────────────────────────────────────────

    def get_stats(self, user_id: str, relationship_id: str) -> dict:
        all_treats = (
            supabase_admin.table("treats")
            .select("*")
            .eq("relationship_id", relationship_id)
            .execute()
        )
        treats = all_treats.data or []
        given = [t for t in treats if t["owed_by"] == user_id and t["status"] == "completed"]
        received = [t for t in treats if t["owed_to"] == user_id and t["status"] == "completed"]
        pending = [t for t in treats if t["status"] == "owed"]

        from collections import Counter
        title_counts = Counter(t["title"] for t in given)
        favorite = title_counts.most_common(1)[0][0] if title_counts else None

        return {
            "treats_given": len(given),
            "treats_received": len(received),
            "pending": len(pending),
            "favorite_treat": favorite,
            "spontaneous_given": len([t for t in given if t.get("is_spontaneous")]),
        }

    # ─── Gifts ─────────────────────────────────────────────────────────────

    def create_gift(
        self, user_id: str, relationship_id: str, data: GiftCreate
    ) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = supabase_admin.table("gifts").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "recipient_id": data.recipient_id,
            "title": data.title,
            "description": data.description,
            "estimated_cost": float(data.estimated_cost) if data.estimated_cost else None,
            "currency": data.currency,
            "status": "idea",
            "visibility": data.visibility,
            "unlock_at": data.unlock_at.isoformat() if data.unlock_at else None,
            "is_wishlist": data.is_wishlist,
            "occasion": data.occasion,
            "created_at": now,
            "updated_at": now,
        }).execute()
        if not result.data:
            raise HTTPException(status_code=500, detail="Failed to create gift.")
        return result.data[0]

    def get_gifts(self, user_id: str, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("gifts")
            .select("*")
            .eq("relationship_id", relationship_id)
            .is_("deleted_at", "null")
            .order("created_at", desc=True)
            .execute()
        )
        now = datetime.now(timezone.utc).isoformat()
        accessible = []
        for gift in result.data or []:
            if gift["created_by"] == user_id:
                accessible.append(gift)
            elif gift["visibility"] == "visible":
                accessible.append(gift)
            elif gift.get("unlock_at") and gift["unlock_at"] <= now:
                accessible.append(gift)
            else:
                accessible.append({
                    "id": gift["id"],
                    "title": "Secret Gift",
                    "visibility": "secret",
                    "recipient_id": gift["recipient_id"],
                    "unlock_at": gift.get("unlock_at"),
                    "occasion": gift.get("occasion"),
                    "created_by": gift["created_by"],
                })
        return accessible

    def update_gift(
        self, user_id: str, gift_id: str, relationship_id: str, data: GiftUpdate
    ) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        payload = {"updated_at": now}
        if data.title is not None:
            payload["title"] = data.title
        if data.description is not None:
            payload["description"] = data.description
        if data.status is not None:
            payload["status"] = data.status
            if data.status == "given":
                payload["given_at"] = now
                self._add_xp(user_id, relationship_id, "gift_given", gift_id)
        if data.estimated_cost is not None:
            payload["estimated_cost"] = float(data.estimated_cost)
        if data.visibility is not None:
            payload["visibility"] = data.visibility
        if data.unlock_at is not None:
            payload["unlock_at"] = data.unlock_at.isoformat()
        if data.occasion is not None:
            payload["occasion"] = data.occasion
        result = (
            supabase_admin.table("gifts")
            .update(payload)
            .eq("id", gift_id)
            .eq("created_by", user_id)
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="Gift not found.")
        return result.data[0]

    def delete_gift(self, user_id: str, gift_id: str):
        supabase_admin.table("gifts").update(
            {"deleted_at": datetime.now(timezone.utc).isoformat()}
        ).eq("id", gift_id).eq("created_by", user_id).execute()

    def get_gift_wishlist(self, relationship_id: str, user_id: str = None) -> List[dict]:
        query = (
            supabase_admin.table("gifts")
            .select("*")
            .eq("relationship_id", relationship_id)
            .eq("is_wishlist", True)
            .is_("deleted_at", "null")
            .order("created_at", desc=True)
        )
        if user_id:
            query = query.eq("recipient_id", user_id)
        result = query.execute()
        return result.data or []


treats_service = TreatsService()
