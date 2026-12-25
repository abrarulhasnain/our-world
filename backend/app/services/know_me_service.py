from datetime import datetime, timezone
from typing import List, Optional
from fastapi import HTTPException
from app.db.client import supabase_admin
from app.schemas.know_me import (
    CategoryCreate, EntryCreate, EntryUpdate,
    WantToTryCreate, LoveAboutYouCreate, KnowAboutMeCreate,
    ComfortThingsUpdate, CurrentFavoritesUpdate,
    MentionedItemCreate, ObservationCreate
)

XP_VALUES = {
    "know_me_entry": 3,
    "mentioned_once": 3,
    "observation_added": 4,
    "love_entry_added": 4,
}


class KnowMeService:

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

    # ─── Categories ────────────────────────────────────────────────────────

    def create_category(
        self, user_id: str, relationship_id: str, data: CategoryCreate
    ) -> dict:
        result = supabase_admin.table("know_me_categories").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "name": data.name,
            "icon": data.icon,
            "is_system": False,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        return result.data[0]

    def get_categories(self, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("know_me_categories")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("is_system", desc=True)
            .order("created_at")
            .execute()
        )
        return result.data or []

    def delete_category(self, user_id: str, category_id: str):
        supabase_admin.table("know_me_categories").delete().eq(
            "id", category_id
        ).eq("created_by", user_id).execute()

    # ─── Entries ───────────────────────────────────────────────────────────

    def create_entry(
        self, user_id: str, relationship_id: str, data: EntryCreate, award_xp: bool = True
    ) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = supabase_admin.table("know_me_entries").insert({
            "category_id": data.category_id,
            "user_id": user_id,
            "title": data.title,
            "value": data.value,
            "created_at": now,
            "updated_at": now,
        }).execute()
        if award_xp:
            self._add_xp(user_id, relationship_id, "know_me_entry", result.data[0]["id"])
        return result.data[0]

    def get_entries(self, user_id: str, category_id: str) -> List[dict]:
        result = (
            supabase_admin.table("know_me_entries")
            .select("*")
            .eq("category_id", category_id)
            .eq("user_id", user_id)
            .order("created_at")
            .execute()
        )
        return result.data or []

    def update_entry(self, user_id: str, entry_id: str, data: EntryUpdate) -> dict:
        payload = {"updated_at": datetime.now(timezone.utc).isoformat()}
        if data.title is not None:
            payload["title"] = data.title
        if data.value is not None:
            payload["value"] = data.value
        result = (
            supabase_admin.table("know_me_entries")
            .update(payload)
            .eq("id", entry_id)
            .eq("user_id", user_id)
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="Entry not found.")
        return result.data[0]

    def delete_entry(self, user_id: str, entry_id: str):
        supabase_admin.table("know_me_entries").delete().eq(
            "id", entry_id
        ).eq("user_id", user_id).execute()

    # ─── Want To Try ───────────────────────────────────────────────────────

    def create_want_to_try(
        self, user_id: str, relationship_id: str, data: WantToTryCreate
    ) -> dict:
        result = supabase_admin.table("want_to_try").insert({
            "relationship_id": relationship_id,
            "user_id": user_id,
            "title": data.title,
            "description": data.description,
            "status": "pending",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        return result.data[0]

    def get_want_to_try(self, user_id: str, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("want_to_try")
            .select("*")
            .eq("relationship_id", relationship_id)
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .execute()
        )
        return result.data or []

    def update_want_to_try_status(
        self, user_id: str, item_id: str, status: str
    ) -> dict:
        if status not in ("pending", "trying", "done"):
            raise HTTPException(status_code=400, detail="Invalid status.")
        payload = {"status": status}
        if status == "done":
            payload["completed_at"] = datetime.now(timezone.utc).isoformat()
        result = (
            supabase_admin.table("want_to_try")
            .update(payload)
            .eq("id", item_id)
            .eq("user_id", user_id)
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="Item not found.")
        return result.data[0]

    def delete_want_to_try(self, user_id: str, item_id: str):
        supabase_admin.table("want_to_try").delete().eq(
            "id", item_id
        ).eq("user_id", user_id).execute()

    # ─── What I Love About You ─────────────────────────────────────────────

    def create_love_entry(
        self, user_id: str, relationship_id: str, data: LoveAboutYouCreate
    ) -> dict:
        result = supabase_admin.table("love_about_you").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "about_user": data.about_user,
            "content": data.content,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        self._add_xp(user_id, relationship_id, "love_entry_added", result.data[0]["id"])
        return result.data[0]

    def get_love_entries(
        self, user_id: str, relationship_id: str, about_user: str = None
    ) -> List[dict]:
        query = (
            supabase_admin.table("love_about_you")
            .select("*")
            .eq("relationship_id", relationship_id)
            .is_("deleted_at", "null")
            .order("created_at", desc=True)
        )
        if about_user:
            query = query.eq("about_user", about_user)
        result = query.execute()
        return result.data or []

    def delete_love_entry(self, user_id: str, entry_id: str):
        supabase_admin.table("love_about_you").update(
            {"deleted_at": datetime.now(timezone.utc).isoformat()}
        ).eq("id", entry_id).eq("created_by", user_id).execute()

    # ─── Things I Want You To Know About Me ───────────────────────────────

    def create_know_about_me(
        self, user_id: str, relationship_id: str, data: KnowAboutMeCreate
    ) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = supabase_admin.table("know_about_me").insert({
            "relationship_id": relationship_id,
            "user_id": user_id,
            "content": data.content,
            "is_private": data.is_private,
            "created_at": now,
            "updated_at": now,
        }).execute()
        return result.data[0]

    def get_know_about_me(
        self, requesting_user_id: str, target_user_id: str, relationship_id: str
    ) -> List[dict]:
        result = (
            supabase_admin.table("know_about_me")
            .select("*")
            .eq("relationship_id", relationship_id)
            .eq("user_id", target_user_id)
            .is_("deleted_at", "null")
            .order("created_at", desc=True)
            .execute()
        )
        entries = result.data or []
        if requesting_user_id != target_user_id:
            entries = [e for e in entries if not e.get("is_private")]
        return entries

    def delete_know_about_me(self, user_id: str, entry_id: str):
        supabase_admin.table("know_about_me").update(
            {"deleted_at": datetime.now(timezone.utc).isoformat()}
        ).eq("id", entry_id).eq("user_id", user_id).execute()

    # ─── Comfort Things ────────────────────────────────────────────────────

    def upsert_comfort_things(
        self, user_id: str, relationship_id: str, data: ComfortThingsUpdate
    ) -> dict:
        existing = (
            supabase_admin.table("comfort_things")
            .select("id")
            .eq("user_id", user_id)
            .eq("relationship_id", relationship_id)
            .execute()
        )
        now = datetime.now(timezone.utc).isoformat()
        payload = {"updated_at": now}
        if data.comfort_food is not None:
            payload["comfort_food"] = data.comfort_food
        if data.comfort_show is not None:
            payload["comfort_show"] = data.comfort_show
        if data.comfort_activity is not None:
            payload["comfort_activity"] = data.comfort_activity
        if data.comfort_song is not None:
            payload["comfort_song"] = data.comfort_song
        if data.need_from_partner is not None:
            payload["need_from_partner"] = data.need_from_partner

        if existing.data:
            result = supabase_admin.table("comfort_things").update(
                payload
            ).eq("id", existing.data[0]["id"]).execute()
        else:
            result = supabase_admin.table("comfort_things").insert({
                "relationship_id": relationship_id,
                "user_id": user_id,
                **payload,
            }).execute()
        return result.data[0]

    def get_comfort_things(
        self, user_id: str, relationship_id: str
    ) -> dict | None:
        try:
            result = (
                supabase_admin.table("comfort_things")
                .select("*")
                .eq("user_id", user_id)
                .eq("relationship_id", relationship_id)
                .maybe_single()
                .execute()
            )
            return result.data if result else None
        except Exception:
            return None

    # ─── Current Favorites ─────────────────────────────────────────────────

    def upsert_current_favorites(
        self, user_id: str, relationship_id: str, data: CurrentFavoritesUpdate
    ) -> dict:
        existing = (
            supabase_admin.table("current_favorites")
            .select("id")
            .eq("user_id", user_id)
            .eq("relationship_id", relationship_id)
            .execute()
        )
        now = datetime.now(timezone.utc).isoformat()
        payload = {"updated_at": now}
        if data.favorite_song is not None:
            payload["favorite_song"] = data.favorite_song
        if data.favorite_food is not None:
            payload["favorite_food"] = data.favorite_food
        if data.favorite_show is not None:
            payload["favorite_show"] = data.favorite_show
        if data.favorite_place is not None:
            payload["favorite_place"] = data.favorite_place
        if data.current_obsession is not None:
            payload["current_obsession"] = data.current_obsession
        if data.current_mood is not None:
            payload["current_mood"] = data.current_mood

        if existing.data:
            result = supabase_admin.table("current_favorites").update(
                payload
            ).eq("id", existing.data[0]["id"]).execute()
        else:
            result = supabase_admin.table("current_favorites").insert({
                "relationship_id": relationship_id,
                "user_id": user_id,
                **payload,
            }).execute()
        return result.data[0]

    def get_current_favorites(
        self, user_id: str, relationship_id: str
    ) -> dict | None:
        try:
            result = (
                supabase_admin.table("current_favorites")
                .select("*")
                .eq("user_id", user_id)
                .eq("relationship_id", relationship_id)
                .maybe_single()
                .execute()
            )
            return result.data if result else None
        except Exception:
            return None

    # ─── Mentioned Items ───────────────────────────────────────────────────

    def create_mentioned_item(
        self, user_id: str, relationship_id: str, data: MentionedItemCreate
    ) -> dict:
        result = supabase_admin.table("mentioned_items").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "mentioned_by": data.mentioned_by,
            "content": data.content,
            "source_date": data.source_date.isoformat() if data.source_date else None,
            "status": "unused",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        self._add_xp(user_id, relationship_id, "mentioned_once", result.data[0]["id"])
        return result.data[0]

    def get_mentioned_items(
        self, user_id: str, relationship_id: str, status: str = None
    ) -> List[dict]:
        query = (
            supabase_admin.table("mentioned_items")
            .select("*")
            .eq("relationship_id", relationship_id)
            .eq("created_by", user_id)
            .order("created_at", desc=True)
        )
        if status:
            query = query.eq("status", status)
        result = query.execute()
        return result.data or []

    def update_mentioned_status(
        self, user_id: str, item_id: str, status: str
    ) -> dict:
        if status not in ("unused", "used", "converted", "archived"):
            raise HTTPException(status_code=400, detail="Invalid status.")
        result = (
            supabase_admin.table("mentioned_items")
            .update({"status": status})
            .eq("id", item_id)
            .eq("created_by", user_id)
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="Item not found.")
        return result.data[0]

    # ─── Observations ──────────────────────────────────────────────────────

    def create_observation(
        self, user_id: str, relationship_id: str, data: ObservationCreate
    ) -> dict:
        result = supabase_admin.table("observations").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "about_user": data.about_user,
            "content": data.content,
            "unlock_at": data.unlock_at.isoformat() if data.unlock_at else None,
            "is_gifted": False,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        self._add_xp(user_id, relationship_id, "observation_added", result.data[0]["id"])
        return result.data[0]

    def get_my_observations(
        self, user_id: str, relationship_id: str
    ) -> List[dict]:
        result = (
            supabase_admin.table("observations")
            .select("*")
            .eq("relationship_id", relationship_id)
            .eq("created_by", user_id)
            .is_("deleted_at", "null")
            .order("created_at", desc=True)
            .execute()
        )
        return result.data or []

    def get_observations_about_me(
        self, user_id: str, relationship_id: str
    ) -> List[dict]:
        now = datetime.now(timezone.utc).isoformat()
        result = (
            supabase_admin.table("observations")
            .select("*")
            .eq("relationship_id", relationship_id)
            .eq("about_user", user_id)
            .is_("deleted_at", "null")
            .execute()
        )
        accessible = []
        for obs in result.data or []:
            if not obs.get("unlock_at"):
                accessible.append(obs)
            elif obs["unlock_at"] <= now:
                accessible.append(obs)
        return accessible

    def gift_observations(
        self, user_id: str, relationship_id: str
    ) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = (
            supabase_admin.table("observations")
            .update({"is_gifted": True, "gifted_at": now, "unlock_at": now})
            .eq("created_by", user_id)
            .eq("relationship_id", relationship_id)
            .eq("is_gifted", False)
            .execute()
        )
        return {"gifted_count": len(result.data or [])}

    def delete_observation(self, user_id: str, obs_id: str):
        supabase_admin.table("observations").update(
            {"deleted_at": datetime.now(timezone.utc).isoformat()}
        ).eq("id", obs_id).eq("created_by", user_id).execute()


know_me_service = KnowMeService()
