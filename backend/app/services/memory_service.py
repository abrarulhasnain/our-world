from datetime import datetime, timezone, date
from typing import Optional, List
from fastapi import HTTPException
from app.db.client import supabase_admin
from app.schemas.memories import (
    MemoryCreate, MemoryUpdate, TagCreate,
    CollectionCreate, MilestoneCreate, QuoteCreate
)

XP_VALUES = {
    "memory_created": 10,
    "photo_attached": 3,
    "video_attached": 5,
    "voice_memory": 5,
    "scheduled_memory": 8,
    "quote_saved": 3,
}


class MemoryService:

    # ─── XP helper ─────────────────────────────────────────────────────────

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

    # ─── Visibility check ──────────────────────────────────────────────────

    def _can_access(self, memory: dict, user_id: str) -> bool:
        if memory["visibility"] == "shared":
            return True
        if memory["created_by"] == user_id:
            return True
        if memory["visibility"] == "scheduled" and memory.get("unlock_at"):
            unlock = datetime.fromisoformat(
                memory["unlock_at"].replace("Z", "+00:00")
            )
            return datetime.now(timezone.utc) >= unlock
        return False

    def _is_deleted_for_user(self, memory_id: str, user_id: str) -> bool:
        try:
            result = (
                supabase_admin.table("user_deleted_content")
                .select("id")
                .eq("user_id", user_id)
                .eq("resource_type", "memory")
                .eq("resource_id", memory_id)
                .maybe_single()
                .execute()
            )
            return result is not None and result.data is not None
        except Exception:
            return False

    # ─── Create memory ─────────────────────────────────────────────────────

    def create_memory(
        self, user_id: str, relationship_id: str, data: MemoryCreate
    ) -> dict:
        if data.visibility == "scheduled" and not data.unlock_at:
            raise HTTPException(
                status_code=400,
                detail="Scheduled memories must have an unlock date.",
            )

        now = datetime.now(timezone.utc).isoformat()
        payload = {
            "relationship_id": relationship_id,
            "created_by": user_id,
            "title": data.title,
            "description": data.description,
            "memory_date": data.memory_date.isoformat(),
            "location": data.location,
            "visibility": data.visibility,
            "unlock_at": data.unlock_at.isoformat() if data.unlock_at else None,
            "memory_type": data.memory_type,
            "media_urls": data.media_urls or [],
            "media_types": data.media_types or [],
            "voice_url": data.voice_url,
            "thumbnail_url": data.thumbnail_url,
            "created_at": now,
            "updated_at": now,
        }

        result = supabase_admin.table("memories").insert(payload).execute()
        if not result.data:
            raise HTTPException(status_code=500, detail="Failed to create memory.")

        memory = result.data[0]
        memory_id = memory["id"]

        # Attach tags
        if data.tag_ids:
            for tag_id in data.tag_ids:
                try:
                    supabase_admin.table("memory_tags").insert({
                        "memory_id": memory_id,
                        "tag_id": tag_id,
                    }).execute()
                except Exception:
                    pass

        # XP
        self._add_xp(user_id, relationship_id, "memory_created", memory_id)
        if data.visibility == "scheduled":
            self._add_xp(user_id, relationship_id, "scheduled_memory", memory_id)
        if data.memory_type == "quote":
            self._add_xp(user_id, relationship_id, "quote_saved", memory_id)
        if data.media_urls:
            for mtype in (data.media_types or []):
                if mtype == "image":
                    self._add_xp(user_id, relationship_id, "photo_attached", memory_id)
                elif mtype == "video":
                    self._add_xp(user_id, relationship_id, "video_attached", memory_id)
        if data.voice_url:
            self._add_xp(user_id, relationship_id, "voice_memory", memory_id)

        return memory

    # ─── Get memories ──────────────────────────────────────────────────────

    def get_memories(
        self,
        user_id: str,
        relationship_id: str,
        search: str = None,
        tag_id: str = None,
        memory_type: str = None,
        created_by: str = None,
        date_from: str = None,
        date_to: str = None,
        limit: int = 20,
        offset: int = 0,
    ) -> List[dict]:
        query = (
            supabase_admin.table("memories")
            .select("*")
            .eq("relationship_id", relationship_id)
            .is_("deleted_at", "null")
            .order("memory_date", desc=True)
            .limit(limit)
            .offset(offset)
        )

        if memory_type:
            query = query.eq("memory_type", memory_type)
        if created_by:
            query = query.eq("created_by", created_by)
        if date_from:
            query = query.gte("memory_date", date_from)
        if date_to:
            query = query.lte("memory_date", date_to)

        result = query.execute()
        memories = result.data or []

        # Filter by visibility and per-user deletion
        accessible = []
        for m in memories:
            if self._is_deleted_for_user(m["id"], user_id):
                continue
            if self._can_access(m, user_id):
                accessible.append(m)

        # Enrich each memory with its tag_ids for client-side tag filtering
        for memory in accessible:
            try:
                tag_result = (
                    supabase_admin.table("memory_tags")
                    .select("tag_id")
                    .eq("memory_id", memory["id"])
                    .execute()
                )
                memory["tag_ids"] = [t["tag_id"] for t in (tag_result.data or [])]
            except Exception:
                memory["tag_ids"] = []

        return accessible

    # ─── Get single memory ─────────────────────────────────────────────────

    def get_memory(self, user_id: str, memory_id: str, relationship_id: str) -> dict:
        try:
            result = (
                supabase_admin.table("memories")
                .select("*")
                .eq("id", memory_id)
                .eq("relationship_id", relationship_id)
                .is_("deleted_at", "null")
                .maybe_single()
                .execute()
            )
        except Exception:
            raise HTTPException(status_code=404, detail="Memory not found.")

        if not result or not result.data:
            raise HTTPException(status_code=404, detail="Memory not found.")

        memory = result.data

        if self._is_deleted_for_user(memory_id, user_id):
            raise HTTPException(status_code=404, detail="Memory not found.")

        if not self._can_access(memory, user_id):
            raise HTTPException(status_code=403, detail="This memory is not accessible yet.")

        try:
            tag_result = (
                supabase_admin.table("memory_tags")
                .select("tag_id")
                .eq("memory_id", memory_id)
                .execute()
            )
            memory["tag_ids"] = [t["tag_id"] for t in (tag_result.data or [])]
        except Exception:
            memory["tag_ids"] = []

        return memory

    # ─── Update memory ─────────────────────────────────────────────────────

    def update_memory(
        self, user_id: str, memory_id: str, relationship_id: str, data: MemoryUpdate
    ) -> dict:
        memory = self.get_memory(user_id, memory_id, relationship_id)

        if memory["created_by"] != user_id:
            raise HTTPException(status_code=403, detail="You can only edit your own memories.")

        payload = {"updated_at": datetime.now(timezone.utc).isoformat()}
        if data.title is not None:
            payload["title"] = data.title
        if data.description is not None:
            payload["description"] = data.description
        if data.memory_date is not None:
            payload["memory_date"] = data.memory_date.isoformat()
        if data.location is not None:
            payload["location"] = data.location
        if data.visibility is not None:
            payload["visibility"] = data.visibility
        if data.unlock_at is not None:
            payload["unlock_at"] = data.unlock_at.isoformat()
        if data.is_favorite is not None:
            payload["is_favorite"] = data.is_favorite
        if data.media_urls is not None:
            payload["media_urls"] = data.media_urls
        if data.media_types is not None:
            payload["media_types"] = data.media_types
        if data.voice_url is not None:
            payload["voice_url"] = data.voice_url
        if data.thumbnail_url is not None:
            payload["thumbnail_url"] = data.thumbnail_url

        result = (
            supabase_admin.table("memories")
            .update(payload)
            .eq("id", memory_id)
            .execute()
        )

        # Update tags if provided
        if data.tag_ids is not None:
            supabase_admin.table("memory_tags").delete().eq("memory_id", memory_id).execute()
            for tag_id in data.tag_ids:
                try:
                    supabase_admin.table("memory_tags").insert({
                        "memory_id": memory_id,
                        "tag_id": tag_id,
                    }).execute()
                except Exception:
                    pass

        return result.data[0]

    # ─── Delete memory (per-user) ──────────────────────────────────────────

    def delete_memory(self, user_id: str, memory_id: str, relationship_id: str):
        # Confirms the memory exists and this user can currently see it
        # (raises 404/403 via get_memory if not).
        self.get_memory(user_id, memory_id, relationship_id)

        # Hard delete for everyone — memories in this relationship are
        # shared context, so either partner deleting it should remove
        # it for both, regardless of visibility (shared/private/scheduled).
        supabase_admin.table("memories").update(
            {"deleted_at": datetime.now(timezone.utc).isoformat()}
        ).eq("id", memory_id).execute()

    # ─── On This Day ───────────────────────────────────────────────────────

    def get_on_this_day(self, user_id: str, relationship_id: str) -> List[dict]:
        today = date.today()

        # Fetch all memories and filter in Python
        result = (
            supabase_admin.table("memories")
            .select("*")
            .eq("relationship_id", relationship_id)
            .is_("deleted_at", "null")
            .order("memory_date", desc=True)
            .execute()
        )

        memories = result.data or []
        matched = []
        for m in memories:
            if not m.get("memory_date"):
                continue
            mem_date = date.fromisoformat(m["memory_date"])
            # Same month and day but different year
            if mem_date.month == today.month and mem_date.day == today.day and mem_date.year != today.year:
                if not self._is_deleted_for_user(m["id"], user_id) and self._can_access(m, user_id):
                    matched.append(m)
        return matched

    # ─── Memory of the day ─────────────────────────────────────────────────

    def get_memory_of_the_day(self, user_id: str, relationship_id: str) -> dict | None:
        import random
        result = (
            supabase_admin.table("memories")
            .select("*")
            .eq("relationship_id", relationship_id)
            .eq("visibility", "shared")
            .is_("deleted_at", "null")
            .execute()
        )
        memories = result.data or []
        accessible = [
            m for m in memories
            if not self._is_deleted_for_user(m["id"], user_id)
        ]
        if not accessible:
            return None
        return random.choice(accessible)

    # ─── Tags ──────────────────────────────────────────────────────────────

    def create_tag(self, user_id: str, relationship_id: str, data: TagCreate) -> dict:
        try:
            result = supabase_admin.table("tags").insert({
                "relationship_id": relationship_id,
                "created_by": user_id,
                "name": data.name,
                "created_at": datetime.now(timezone.utc).isoformat(),
            }).execute()
            return result.data[0]
        except Exception:
            raise HTTPException(status_code=409, detail="Tag already exists.")

    def get_tags(self, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("tags")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("name")
            .execute()
        )
        return result.data or []

    # ─── Collections ───────────────────────────────────────────────────────

    def create_collection(
        self, user_id: str, relationship_id: str, data: CollectionCreate
    ) -> dict:
        result = supabase_admin.table("collections").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "name": data.name,
            "description": data.description,
            "is_system": False,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        return result.data[0]

    def get_collections(self, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("collections")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("created_at")
            .execute()
        )
        return result.data or []

    def add_to_collection(
        self, user_id: str, collection_id: str, resource_type: str, resource_id: str
    ) -> dict:
        try:
            result = supabase_admin.table("collection_items").insert({
                "collection_id": collection_id,
                "resource_type": resource_type,
                "resource_id": resource_id,
                "added_by": user_id,
                "created_at": datetime.now(timezone.utc).isoformat(),
            }).execute()
            return result.data[0]
        except Exception:
            raise HTTPException(status_code=409, detail="Item already in collection.")

    def remove_from_collection(self, user_id: str, collection_id: str, resource_id: str):
        try:
            supabase_admin.table("collection_items")\
                .delete()\
                .eq("collection_id", collection_id)\
                .eq("resource_id", resource_id)\
                .execute()
        except Exception:
            raise HTTPException(status_code=404, detail="Item not found in collection.")

    def get_collection_items(self, collection_id: str) -> List[dict]:
        result = (
            supabase_admin.table("collection_items")
            .select("*")
            .eq("collection_id", collection_id)
            .order("created_at", desc=True)
            .execute()
        )
        return result.data or []

    # ─── Milestones / Our Firsts ───────────────────────────────────────────

    def create_milestone(
        self, user_id: str, relationship_id: str, data: MilestoneCreate
    ) -> dict:
        result = supabase_admin.table("relationship_milestones").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "title": data.title,
            "description": data.description,
            "milestone_date": data.milestone_date.isoformat(),
            "category": data.category,
            "memory_id": data.memory_id,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        return result.data[0]

    def get_milestones(self, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("relationship_milestones")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("milestone_date")
            .execute()
        )
        return result.data or []

    # ─── Quotes ────────────────────────────────────────────────────────────

    def create_quote(
        self, user_id: str, relationship_id: str, data: QuoteCreate
    ) -> dict:
        result = supabase_admin.table("our_quotes").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "said_by": data.said_by,
            "content": data.content,
            "context": data.context,
            "quote_date": data.quote_date.isoformat() if data.quote_date else None,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()

        self._add_xp(user_id, relationship_id, "quote_saved", result.data[0]["id"])
        return result.data[0]

    def get_quotes(self, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("our_quotes")
            .select("*")
            .eq("relationship_id", relationship_id)
            .is_("deleted_at", "null")
            .order("created_at", desc=True)
            .execute()
        )
        return result.data or []


memory_service = MemoryService()
