from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple
from fastapi import HTTPException
from pydantic import ValidationError

from app.db.client import supabase_admin
from app.db.retry import run_with_retry
from app.schemas.memories import MemoryCreate, MilestoneCreate, QuoteCreate, TagCreate
from app.schemas.calendar import ImportantDateCreate, CountdownCreate, TogetherSinceUpdate
from app.schemas.dictionary import DictionaryEntryCreate, OurPlaceCreate
from app.schemas.future_plans import FuturePlanCreate, PromiseCreate
from app.schemas.treats import WishlistCreate
from app.schemas.know_me import CategoryCreate, EntryCreate
from app.schemas.chat_import import ChatImportItem

from app.services.memory_service import memory_service
from app.services.calendar_service import calendar_service
from app.services.dictionary_service import dictionary_service
from app.services.future_plans_service import future_plans_service
from app.services.treats_service import treats_service
from app.services.know_me_service import know_me_service


_PRIORITY_MAP = {
    "low": 1,
    "medium": 3,
    "high": 5,
}


def _norm(val: Optional[str]) -> str:
    return (val or "").strip().lower()


def _date_prefix(val: Any) -> str:
    if val is None:
        return ""
    return str(val).strip()[:10]


class ChatImportService:
    """Handles safe, idempotent import of chat-extracted data and stats."""

    def _get_insights(self, relationship_id: str) -> Tuple[dict, Optional[str]]:
        try:
            res = run_with_retry(
                lambda: supabase_admin.table("chat_insights")
                .select("data, updated_at")
                .eq("relationship_id", relationship_id)
                .maybe_single()
                .execute()
            )
            if res and res.data:
                return dict(res.data.get("data") or {}), res.data.get("updated_at")
        except Exception:
            pass
        return {}, None

    def _save_insights(self, relationship_id: str, data: dict) -> str:
        now = datetime.now(timezone.utc).isoformat()
        run_with_retry(
            lambda: supabase_admin.table("chat_insights")
            .upsert(
                {
                    "relationship_id": relationship_id,
                    "data": data,
                    "updated_at": now,
                },
                on_conflict="relationship_id",
            )
            .execute()
        )
        return now

    def _get_members(self, relationship_id: str) -> Tuple[List[str], Dict[str, str]]:
        members_res = run_with_retry(
            lambda: supabase_admin.table("relationship_members")
            .select("user_id")
            .eq("relationship_id", relationship_id)
            .execute()
        )
        user_ids = [m["user_id"] for m in (members_res.data or []) if m.get("user_id")]
        if not user_ids:
            return [], {}

        profiles_res = run_with_retry(
            lambda: supabase_admin.table("profiles")
            .select("id, display_name")
            .in_("id", user_ids)
            .execute()
        )
        name_map: Dict[str, str] = {}
        for p in profiles_res.data or []:
            dn = _norm(p.get("display_name"))
            if dn:
                name_map[dn] = p["id"]
        return user_ids, name_map

    def _resolve_member(self, name: Optional[str], name_map: Dict[str, str]) -> str:
        key = _norm(name)
        if not key:
            raise ValueError("Member name is required.")
        if key in name_map:
            return name_map[key]
        # Fallback: match first token of display_name if unique
        matches = [uid for dn, uid in name_map.items() if dn.split(" ")[0] == key]
        if len(matches) == 1:
            return matches[0]
        raise ValueError(f"Could not match member name '{name}' in relationship profiles.")

    def _other_member(self, member_id: str, user_ids: List[str]) -> str:
        others = [uid for uid in user_ids if uid != member_id]
        if not others:
            raise ValueError("Partner not found in relationship.")
        return others[0]

    def _load_existing_sets(self, relationship_id: str, types: set) -> Dict[str, Any]:
        cache: Dict[str, Any] = {}

        if "important_date" in types:
            res = run_with_retry(
                lambda: supabase_admin.table("important_dates")
                .select("date, title, category")
                .eq("relationship_id", relationship_id)
                .execute()
            )
            title_keys = set()
            cat_keys = set()
            for r in res.data or []:
                d = _date_prefix(r.get("date"))
                title_keys.add((d, _norm(r.get("title"))))
                cat_keys.add((d, _norm(r.get("category"))))
            cache["important_date"] = (title_keys, cat_keys)

        if "countdown" in types:
            res = run_with_retry(
                lambda: supabase_admin.table("countdowns")
                .select("title, target_date")
                .eq("relationship_id", relationship_id)
                .is_("deleted_at", "null")
                .execute()
            )
            cache["countdown"] = {
                (_norm(r.get("title")), _date_prefix(r.get("target_date")))
                for r in (res.data or [])
            }

        if "milestone" in types:
            res = run_with_retry(
                lambda: supabase_admin.table("relationship_milestones")
                .select("category, milestone_date")
                .eq("relationship_id", relationship_id)
                .execute()
            )
            cache["milestone"] = {
                (_norm(r.get("category")), _date_prefix(r.get("milestone_date")))
                for r in (res.data or [])
            }

        if "quote" in types:
            res = run_with_retry(
                lambda: supabase_admin.table("our_quotes")
                .select("content")
                .eq("relationship_id", relationship_id)
                .is_("deleted_at", "null")
                .execute()
            )
            cache["quote"] = {_norm(r.get("content")) for r in (res.data or [])}

        if "memory" in types:
            res = run_with_retry(
                lambda: supabase_admin.table("memories")
                .select("title, memory_date")
                .eq("relationship_id", relationship_id)
                .is_("deleted_at", "null")
                .execute()
            )
            cache["memory"] = {
                (_norm(r.get("title")), _date_prefix(r.get("memory_date")))
                for r in (res.data or [])
            }
            tags_res = run_with_retry(
                lambda: supabase_admin.table("tags")
                .select("id, name")
                .eq("relationship_id", relationship_id)
                .execute()
            )
            cache["tags"] = {
                _norm(t.get("name")): t["id"] for t in (tags_res.data or []) if t.get("name")
            }

        if "dictionary_word" in types:
            res = run_with_retry(
                lambda: supabase_admin.table("dictionary_entries")
                .select("term")
                .eq("relationship_id", relationship_id)
                .is_("deleted_at", "null")
                .execute()
            )
            cache["dictionary_word"] = {_norm(r.get("term")) for r in (res.data or [])}

        if "place" in types:
            res = run_with_retry(
                lambda: supabase_admin.table("our_places")
                .select("our_name")
                .eq("relationship_id", relationship_id)
                .is_("deleted_at", "null")
                .execute()
            )
            cache["place"] = {_norm(r.get("our_name")) for r in (res.data or [])}

        if "wishlist" in types:
            res = run_with_retry(
                lambda: supabase_admin.table("treat_wishlist")
                .select("title")
                .eq("relationship_id", relationship_id)
                .execute()
            )
            cache["wishlist"] = {_norm(r.get("title")) for r in (res.data or [])}

        if "future_plan" in types or "plan" in types:
            res = run_with_retry(
                lambda: supabase_admin.table("future_plans")
                .select("title")
                .eq("relationship_id", relationship_id)
                .is_("deleted_at", "null")
                .execute()
            )
            cache["future_plan"] = {_norm(r.get("title")) for r in (res.data or [])}

        if "promise" in types:
            res = run_with_retry(
                lambda: supabase_admin.table("future_promises")
                .select("promise")
                .eq("relationship_id", relationship_id)
                .execute()
            )
            cache["promise"] = {_norm(r.get("promise")) for r in (res.data or [])}

        if "know_me" in types:
            cats_res = run_with_retry(
                lambda: supabase_admin.table("know_me_categories")
                .select("id, name")
                .eq("relationship_id", relationship_id)
                .execute()
            )
            cache["know_me_categories"] = {
                _norm(c.get("name")): c["id"]
                for c in (cats_res.data or [])
                if c.get("name")
            }

        return cache

    def _is_duplicate(self, item_type: str, data: dict, cache: Dict[str, Any]) -> bool:
        if item_type == "important_date":
            title_keys, cat_keys = cache["important_date"]
            d = _date_prefix(data.get("date"))
            return (d, _norm(data.get("title"))) in title_keys or (
                d,
                _norm(data.get("category") or "custom"),
            ) in cat_keys
        if item_type == "countdown":
            return (_norm(data.get("title")), _date_prefix(data.get("target_date"))) in cache["countdown"]
        if item_type == "milestone":
            return (
                _norm(data.get("category") or "custom"),
                _date_prefix(data.get("milestone_date")),
            ) in cache["milestone"]
        if item_type == "quote":
            return _norm(data.get("content")) in cache["quote"]
        if item_type == "memory":
            return (_norm(data.get("title")), _date_prefix(data.get("memory_date"))) in cache["memory"]
        if item_type == "dictionary_word":
            return _norm(data.get("term")) in cache["dictionary_word"]
        if item_type == "place":
            return _norm(data.get("our_name")) in cache["place"]
        if item_type == "wishlist":
            return _norm(data.get("title")) in cache["wishlist"]
        if item_type in ("future_plan", "plan"):
            return _norm(data.get("title")) in cache["future_plan"]
        if item_type == "promise":
            return _norm(data.get("promise")) in cache["promise"]
        return False

    def _record_created_in_cache(self, item_type: str, data: dict, cache: Dict[str, Any]) -> None:
        if item_type == "important_date":
            title_keys, cat_keys = cache["important_date"]
            d = _date_prefix(data.get("date"))
            title_keys.add((d, _norm(data.get("title"))))
            cat_keys.add((d, _norm(data.get("category") or "custom")))
        elif item_type == "countdown":
            cache["countdown"].add((_norm(data.get("title")), _date_prefix(data.get("target_date"))))
        elif item_type == "milestone":
            cache["milestone"].add((_norm(data.get("category") or "custom"), _date_prefix(data.get("milestone_date"))))
        elif item_type == "quote":
            cache["quote"].add(_norm(data.get("content")))
        elif item_type == "memory":
            cache["memory"].add((_norm(data.get("title")), _date_prefix(data.get("memory_date"))))
        elif item_type == "dictionary_word":
            cache["dictionary_word"].add(_norm(data.get("term")))
        elif item_type == "place":
            cache["place"].add(_norm(data.get("our_name")))
        elif item_type == "wishlist":
            cache["wishlist"].add(_norm(data.get("title")))
        elif item_type in ("future_plan", "plan"):
            cache["future_plan"].add(_norm(data.get("title")))
        elif item_type == "promise":
            cache["promise"].add(_norm(data.get("promise")))

    def _resolve_memory_tags(
        self, user_id: str, relationship_id: str, raw_tags: Any, tag_map: Dict[str, str]
    ) -> List[str]:
        tag_ids: List[str] = []
        for raw in (raw_tags or [])[:2]:
            name = _norm(str(raw))
            if not name:
                continue
            if name in tag_map:
                tag_ids.append(tag_map[name])
                continue
            try:
                created = run_with_retry(
                    lambda n=name: memory_service.create_tag(
                        user_id, relationship_id, TagCreate(name=n)
                    )
                )
                tag_map[name] = created["id"]
                tag_ids.append(created["id"])
            except HTTPException:
                # Tag may already exist; refresh map
                tags_res = run_with_retry(
                    lambda: supabase_admin.table("tags")
                    .select("id, name")
                    .eq("relationship_id", relationship_id)
                    .execute()
                )
                for t in tags_res.data or []:
                    if t.get("name"):
                        tag_map[_norm(t["name"])] = t["id"]
                if name in tag_map:
                    tag_ids.append(tag_map[name])
        return tag_ids

    def _create_item(
        self,
        user_id: str,
        relationship_id: str,
        item_type: str,
        data: dict,
        user_ids: List[str],
        name_map: Dict[str, str],
        cache: Dict[str, Any],
    ) -> None:
        if item_type == "milestone":
            model = MilestoneCreate(
                title=data.get("title"),
                description=data.get("description"),
                milestone_date=data.get("milestone_date"),
                category=data.get("category") or "custom",
            )
            run_with_retry(lambda: memory_service.create_milestone(user_id, relationship_id, model))

        elif item_type == "quote":
            model = QuoteCreate(
                content=data.get("content"),
                said_by=data.get("said_by") or "Us",
                context=data.get("context"),
                quote_date=data.get("quote_date"),
            )
            run_with_retry(lambda: memory_service.create_quote(user_id, relationship_id, model, award_xp=False))

        elif item_type == "memory":
            visibility = data.get("visibility") or "shared"
            if visibility not in ("shared", "private"):
                visibility = "shared"
            tag_ids = self._resolve_memory_tags(
                user_id, relationship_id, data.get("tags"), cache["tags"]
            )
            model = MemoryCreate(
                title=data.get("title"),
                description=data.get("description"),
                memory_date=data.get("memory_date"),
                memory_type=data.get("memory_type") or "regular",
                visibility=visibility,
                tag_ids=tag_ids,
            )
            run_with_retry(lambda: memory_service.create_memory(user_id, relationship_id, model, award_xp=False))

        elif item_type == "dictionary_word":
            model = DictionaryEntryCreate(
                term=data.get("term"),
                meaning=data.get("meaning"),
                origin_story=data.get("origin_story"),
                origin_date=data.get("origin_date"),
                category=data.get("category") or "phrase",
            )
            run_with_retry(lambda: dictionary_service.create_entry(user_id, relationship_id, model, award_xp=False))

        elif item_type == "place":
            model = OurPlaceCreate(
                our_name=data.get("our_name"),
                real_name=data.get("real_name"),
                meaning=data.get("meaning"),
                location=data.get("location"),
            )
            run_with_retry(lambda: dictionary_service.create_place(user_id, relationship_id, model, award_xp=False))

        elif item_type == "important_date":
            model = ImportantDateCreate(
                title=data.get("title"),
                description=data.get("description"),
                date=data.get("date"),
                category=data.get("category") or "custom",
                is_recurring=bool(data.get("is_recurring", False)),
            )
            run_with_retry(lambda: calendar_service.create_important_date(user_id, relationship_id, model))

        elif item_type == "countdown":
            model = CountdownCreate(
                title=data.get("title"),
                target_date=data.get("target_date"),
                category=data.get("category") or "custom",
                is_recurring=bool(data.get("is_recurring", False)),
                emoji=data.get("emoji"),
            )
            run_with_retry(lambda: calendar_service.create_countdown(user_id, relationship_id, model, award_xp=False))

        elif item_type in ("future_plan", "plan"):
            model = FuturePlanCreate(
                title=data.get("title"),
                description=data.get("description"),
                category=data.get("category") or "custom",
                status=data.get("status") or "idea",
                location=data.get("location"),
                estimated_cost=data.get("estimated_cost"),
                why_we_want_this=data.get("why_we_want_this"),
            )
            run_with_retry(lambda: future_plans_service.create_plan(user_id, relationship_id, model, award_xp=False))

        elif item_type == "wishlist":
            raw_prio = data.get("priority", "medium")
            if isinstance(raw_prio, int):
                prio_int = raw_prio
            else:
                prio_key = _norm(str(raw_prio))
                if prio_key not in _PRIORITY_MAP:
                    raise ValueError("priority must be low, medium, or high.")
                prio_int = _PRIORITY_MAP[prio_key]

            wanted_by = data.get("wanted_by")
            if not wanted_by or _norm(wanted_by) == "both":
                author_id = user_id
            else:
                author_id = self._resolve_member(wanted_by, name_map)

            model = WishlistCreate(
                title=data.get("title"),
                description=data.get("description"),
                priority=prio_int,
            )
            run_with_retry(lambda: treats_service.create_wishlist_item(author_id, relationship_id, model))

        elif item_type == "promise":
            author_id = self._resolve_member(data.get("made_by"), name_map)
            recipient_id = self._other_member(author_id, user_ids)
            condition = (data.get("condition") or "").strip() or "From our chat"
            model = PromiseCreate(
                condition=condition,
                promise=data.get("promise"),
                recipient_id=recipient_id,
            )
            run_with_retry(lambda: future_plans_service.create_promise(author_id, relationship_id, model, award_xp=False))

        elif item_type == "know_me":
            about_id = self._resolve_member(data.get("about"), name_map)
            cat_name = (data.get("category") or "").strip()
            if not cat_name:
                raise ValueError("Know Me category is required.")
            item_text = (data.get("item") or "").strip()
            if not item_text:
                raise ValueError("Know Me item is required.")

            cat_map = cache["know_me_categories"]
            cat_key = _norm(cat_name)
            if cat_key in cat_map:
                cat_id = cat_map[cat_key]
            else:
                cat_model = CategoryCreate(name=cat_name)
                created_cat = run_with_retry(
                    lambda: know_me_service.create_category(user_id, relationship_id, cat_model)
                )
                cat_id = created_cat["id"]
                cat_map[cat_key] = cat_id

            entry_model = EntryCreate(category_id=cat_id, title=item_text)
            run_with_retry(
                lambda: know_me_service.create_entry(about_id, relationship_id, entry_model, award_xp=False)
            )

        elif item_type == "together_since":
            model = TogetherSinceUpdate(together_since=data.get("date"))
            run_with_retry(lambda: calendar_service.set_together_since(relationship_id, model))

        else:
            raise ValueError(f"Unsupported item type '{item_type}'.")

    def apply_import(
        self, user_id: str, relationship_id: str, items: List[ChatImportItem]
    ) -> List[dict]:
        insights_data, _ = self._get_insights(relationship_id)
        imported_ids: List[str] = list(insights_data.get("imported_ids") or [])
        imported_set = set(imported_ids)

        user_ids, name_map = self._get_members(relationship_id)
        present_types = {item.type for item in items}
        cache = self._load_existing_sets(relationship_id, present_types)

        results: List[dict] = []
        any_new = False

        for item in items:
            if item.id in imported_set:
                results.append({"id": item.id, "status": "skipped_duplicate"})
                continue

            try:
                if self._is_duplicate(item.type, item.data, cache):
                    results.append({"id": item.id, "status": "skipped_duplicate"})
                    continue

                self._create_item(
                    user_id=user_id,
                    relationship_id=relationship_id,
                    item_type=item.type,
                    data=item.data,
                    user_ids=user_ids,
                    name_map=name_map,
                    cache=cache,
                )
                self._record_created_in_cache(item.type, item.data, cache)
                imported_ids.append(item.id)
                imported_set.add(item.id)
                any_new = True
                results.append({"id": item.id, "status": "created"})
            except ValidationError as exc:
                msg = "; ".join(e.get("msg", "Invalid value") for e in exc.errors())
                results.append({"id": item.id, "status": "failed", "error": msg})
            except HTTPException as exc:
                results.append({"id": item.id, "status": "failed", "error": str(exc.detail)})
            except Exception as exc:
                results.append({"id": item.id, "status": "failed", "error": str(exc)})

        if any_new:
            insights_data["imported_ids"] = imported_ids
            self._save_insights(relationship_id, insights_data)

        return results

    def save_stats(self, relationship_id: str, raw_stats: Dict[str, Any]) -> dict:
        sanitized: Dict[str, Any] = {}

        if raw_stats.get("first_message_date") is not None:
            sanitized["first_message_date"] = str(raw_stats["first_message_date"])
        if raw_stats.get("total_messages") is not None:
            sanitized["total_messages"] = int(raw_stats["total_messages"])
        if raw_stats.get("active_days") is not None:
            sanitized["active_days"] = int(raw_stats["active_days"])
        if isinstance(raw_stats.get("busiest_day"), dict):
            bd = raw_stats["busiest_day"]
            sanitized["busiest_day"] = {
                "date": str(bd.get("date") or ""),
                "message_count": int(bd.get("message_count") or 0),
            }
        if raw_stats.get("longest_gap_text") is not None:
            sanitized["longest_gap_text"] = str(raw_stats["longest_gap_text"])
        if raw_stats.get("longest_gap_days") is not None:
            sanitized["longest_gap_days"] = float(raw_stats["longest_gap_days"])
        if raw_stats.get("i_love_you_total") is not None:
            sanitized["i_love_you_total"] = int(raw_stats["i_love_you_total"])
        if raw_stats.get("average_replies_per_day") is not None:
            sanitized["average_replies_per_day"] = float(raw_stats["average_replies_per_day"])
        if isinstance(raw_stats.get("top_emojis"), list):
            emojis = []
            for entry in raw_stats["top_emojis"][:10]:
                if isinstance(entry, dict) and entry.get("emoji") is not None:
                    emojis.append({
                        "emoji": str(entry["emoji"]),
                        "count": int(entry.get("count") or 0),
                    })
            sanitized["top_emojis"] = emojis

        insights_data, _ = self._get_insights(relationship_id)
        insights_data["stats"] = sanitized
        updated_at = self._save_insights(relationship_id, insights_data)
        return {"stats": sanitized, "updated_at": updated_at}

    def get_stats(self, relationship_id: str) -> dict:
        insights_data, updated_at = self._get_insights(relationship_id)
        return {
            "stats": insights_data.get("stats", None),
            "updated_at": updated_at,
        }


chat_import_service = ChatImportService()
