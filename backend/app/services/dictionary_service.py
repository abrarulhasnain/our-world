from datetime import datetime, timezone
from typing import List, Optional
from fastapi import HTTPException
from app.db.client import supabase_admin
from app.schemas.dictionary import (
    DictionaryEntryCreate, DictionaryEntryUpdate,
    OurLanguageCreate, OurSongCreate, BannedWordCreate,
    LateNightThoughtCreate, WordPromiseCreate,
    OurPlaceCreate, ThingThatIsOursCreate
)

XP_VALUES = {
    "dictionary_entry": 3,
    "our_language_word": 4,
    "song_added": 3,
    "promise_added": 5,
    "place_added": 3,
}


class DictionaryService:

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

    # ─── Dictionary ────────────────────────────────────────────────────────

    def create_entry(
        self, user_id: str, relationship_id: str, data: DictionaryEntryCreate, award_xp: bool = True
    ) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = supabase_admin.table("dictionary_entries").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "term": data.term,
            "meaning": data.meaning,
            "origin_story": data.origin_story,
            "origin_date": data.origin_date.isoformat() if data.origin_date else None,
            "category": data.category,
            "memory_id": data.memory_id,
            "created_at": now,
            "updated_at": now,
        }).execute()
        if award_xp:
            self._add_xp(user_id, relationship_id, "dictionary_entry", result.data[0]["id"])
        return result.data[0]

    def get_entries(
        self, relationship_id: str, category: str = None, search: str = None
    ) -> List[dict]:
        query = (
            supabase_admin.table("dictionary_entries")
            .select("*")
            .eq("relationship_id", relationship_id)
            .is_("deleted_at", "null")
            .order("created_at", desc=True)
        )
        if category:
            query = query.eq("category", category)
        result = query.execute()
        entries = result.data or []
        if search:
            search = search.lower()
            entries = [
                e for e in entries
                if search in e["term"].lower() or search in e["meaning"].lower()
            ]
        return entries

    def update_entry(
        self, entry_id: str, user_id: str, data: DictionaryEntryUpdate
    ) -> dict:
        payload = {"updated_at": datetime.now(timezone.utc).isoformat()}
        if data.term is not None:
            payload["term"] = data.term
        if data.meaning is not None:
            payload["meaning"] = data.meaning
        if data.origin_story is not None:
            payload["origin_story"] = data.origin_story
        if data.origin_date is not None:
            payload["origin_date"] = data.origin_date.isoformat()
        if data.category is not None:
            payload["category"] = data.category
        result = (
            supabase_admin.table("dictionary_entries")
            .update(payload)
            .eq("id", entry_id)
            .eq("created_by", user_id)
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="Entry not found.")
        return result.data[0]

    def delete_entry(self, entry_id: str, user_id: str):
        supabase_admin.table("dictionary_entries").update(
            {"deleted_at": datetime.now(timezone.utc).isoformat()}
        ).eq("id", entry_id).eq("created_by", user_id).execute()

    # ─── Our Language ──────────────────────────────────────────────────────

    def create_language_word(
        self, user_id: str, relationship_id: str, data: OurLanguageCreate
    ) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = supabase_admin.table("our_language").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "real_word": data.real_word,
            "our_meaning": data.our_meaning,
            "usage_example": data.usage_example,
            "category": data.category,
            "created_at": now,
            "updated_at": now,
        }).execute()
        self._add_xp(user_id, relationship_id, "our_language_word", result.data[0]["id"])
        return result.data[0]

    def get_language_words(
        self, relationship_id: str, category: str = None
    ) -> List[dict]:
        query = (
            supabase_admin.table("our_language")
            .select("*")
            .eq("relationship_id", relationship_id)
            .is_("deleted_at", "null")
            .order("created_at", desc=True)
        )
        if category:
            query = query.eq("category", category)
        result = query.execute()
        return result.data or []

    def delete_language_word(self, word_id: str, user_id: str):
        supabase_admin.table("our_language").update(
            {"deleted_at": datetime.now(timezone.utc).isoformat()}
        ).eq("id", word_id).eq("created_by", user_id).execute()

    # ─── Our Songs ─────────────────────────────────────────────────────────

    def create_song(
        self, user_id: str, relationship_id: str, data: OurSongCreate
    ) -> dict:
        result = supabase_admin.table("our_songs").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "title": data.title,
            "artist": data.artist,
            "category": data.category,
            "note": data.note,
            "spotify_url": data.spotify_url,
            "youtube_url": data.youtube_url,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        self._add_xp(user_id, relationship_id, "song_added", result.data[0]["id"])
        return result.data[0]

    def get_songs(
        self, relationship_id: str, category: str = None
    ) -> List[dict]:
        query = (
            supabase_admin.table("our_songs")
            .select("*")
            .eq("relationship_id", relationship_id)
            .is_("deleted_at", "null")
            .order("category")
            .order("created_at", desc=True)
        )
        if category:
            query = query.eq("category", category)
        result = query.execute()
        return result.data or []

    def delete_song(self, song_id: str, user_id: str):
        supabase_admin.table("our_songs").update(
            {"deleted_at": datetime.now(timezone.utc).isoformat()}
        ).eq("id", song_id).eq("created_by", user_id).execute()

    # ─── Banned Words ──────────────────────────────────────────────────────

    def create_banned_word(
        self, user_id: str, relationship_id: str, data: BannedWordCreate
    ) -> dict:
        result = supabase_admin.table("banned_words").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "word": data.word,
            "reason": data.reason,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        return result.data[0]

    def get_banned_words(self, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("banned_words")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("created_at", desc=True)
            .execute()
        )
        return result.data or []

    def delete_banned_word(self, word_id: str, relationship_id: str):
        supabase_admin.table("banned_words").delete().eq(
            "id", word_id
        ).eq("relationship_id", relationship_id).execute()

    # ─── Late Night Thoughts ───────────────────────────────────────────────

    def create_thought(
        self, user_id: str, relationship_id: str, data: LateNightThoughtCreate
    ) -> dict:
        result = supabase_admin.table("late_night_thoughts").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "content": data.content,
            "thought_type": data.thought_type,
            "shared_with_partner": data.shared_with_partner,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        return result.data[0]

    def get_thoughts(
        self, user_id: str, relationship_id: str, thought_type: str = None
    ) -> List[dict]:
        query = (
            supabase_admin.table("late_night_thoughts")
            .select("*")
            .eq("relationship_id", relationship_id)
            .is_("deleted_at", "null")
            .order("created_at", desc=True)
        )
        if thought_type:
            query = query.eq("thought_type", thought_type)
        result = query.execute()
        thoughts = result.data or []
        return [
            t for t in thoughts
            if t["created_by"] == user_id or t["shared_with_partner"]
        ]

    def share_thought(self, user_id: str, thought_id: str) -> dict:
        result = (
            supabase_admin.table("late_night_thoughts")
            .update({"shared_with_partner": True})
            .eq("id", thought_id)
            .eq("created_by", user_id)
            .execute()
        )
        if not result.data:
            raise HTTPException(status_code=404, detail="Thought not found.")
        return result.data[0]

    def delete_thought(self, user_id: str, thought_id: str):
        supabase_admin.table("late_night_thoughts").update(
            {"deleted_at": datetime.now(timezone.utc).isoformat()}
        ).eq("id", thought_id).eq("created_by", user_id).execute()

    # ─── Word Promises ─────────────────────────────────────────────────────

    def create_promise(
        self, user_id: str, relationship_id: str, data: WordPromiseCreate
    ) -> dict:
        result = supabase_admin.table("word_promises").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "word": data.word,
            "meaning": data.meaning,
            "occasion": data.occasion,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        self._add_xp(user_id, relationship_id, "promise_added", result.data[0]["id"])
        return result.data[0]

    def get_promises(self, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("word_promises")
            .select("*")
            .eq("relationship_id", relationship_id)
            .is_("deleted_at", "null")
            .order("created_at", desc=True)
            .execute()
        )
        return result.data or []

    def delete_promise(self, promise_id: str, user_id: str):
        supabase_admin.table("word_promises").update(
            {"deleted_at": datetime.now(timezone.utc).isoformat()}
        ).eq("id", promise_id).eq("created_by", user_id).execute()

    # ─── Our Places ────────────────────────────────────────────────────────

    def create_place(
        self, user_id: str, relationship_id: str, data: OurPlaceCreate, award_xp: bool = True
    ) -> dict:
        result = supabase_admin.table("our_places").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "our_name": data.our_name,
            "real_name": data.real_name,
            "meaning": data.meaning,
            "location": data.location,
            "memory_id": data.memory_id,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        if award_xp:
            self._add_xp(user_id, relationship_id, "place_added", result.data[0]["id"])
        return result.data[0]

    def get_places(self, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("our_places")
            .select("*")
            .eq("relationship_id", relationship_id)
            .is_("deleted_at", "null")
            .order("created_at", desc=True)
            .execute()
        )
        return result.data or []

    def delete_place(self, place_id: str, user_id: str):
        supabase_admin.table("our_places").update(
            {"deleted_at": datetime.now(timezone.utc).isoformat()}
        ).eq("id", place_id).eq("created_by", user_id).execute()

    # ─── Things That Are Ours ──────────────────────────────────────────────

    def create_thing(
        self, user_id: str, relationship_id: str, data: ThingThatIsOursCreate
    ) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = supabase_admin.table("things_that_are_ours").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "category": data.category,
            "label": data.label,
            "value": data.value,
            "story": data.story,
            "created_at": now,
            "updated_at": now,
        }).execute()
        return result.data[0]

    def get_things(
        self, relationship_id: str, category: str = None
    ) -> List[dict]:
        query = (
            supabase_admin.table("things_that_are_ours")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("category")
            .order("created_at")
        )
        if category:
            query = query.eq("category", category)
        result = query.execute()
        return result.data or []

    def delete_thing(self, thing_id: str, relationship_id: str):
        supabase_admin.table("things_that_are_ours").delete().eq(
            "id", thing_id
        ).eq("relationship_id", relationship_id).execute()


dictionary_service = DictionaryService()
