import random
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timezone, timedelta
from typing import Optional
from fastapi import HTTPException
from app.db.client import supabase_admin
from app.db.retry import run_with_retry

# Pakistan time (UTC+5, no DST) — the canonical "today" for daily questions.
PKT = timezone(timedelta(hours=5))

# Module-level cache for profiles.display_name with a 10-minute TTL.
_NAME_CACHE: dict[str, tuple[str, float]] = {}
_NAME_TTL_SECONDS = 600.0


def _extract_bank(row: dict) -> tuple[str, Optional[list[str]]]:
    bank = row.get("daily_question_bank")
    if isinstance(bank, list):
        bank = bank[0] if bank else None
    if not isinstance(bank, dict):
        bank = {}
    return bank.get("question", ""), bank.get("options")


class DailyQuestionService:
    # ─── Time helpers ──────────────────────────────────────────────────────

    def _now(self) -> datetime:
        return datetime.now(PKT)

    def _today(self) -> date:
        return self._now().date()

    # ─── Partner / name helpers ────────────────────────────────────────────

    def _get_names(self, user_ids) -> dict[str, str]:
        ids = [uid for uid in (user_ids or []) if uid]
        if not ids:
            return {}

        now = time.monotonic()
        names: dict[str, str] = {}
        missing: list[str] = []

        for uid in ids:
            cached = _NAME_CACHE.get(uid)
            if cached and (now - cached[1]) < _NAME_TTL_SECONDS:
                names[uid] = cached[0]
            else:
                missing.append(uid)

        if missing:
            result = run_with_retry(
                lambda: (
                    supabase_admin.table("profiles")
                    .select("id, display_name")
                    .in_("id", missing)
                    .execute()
                )
            )
            fetched_now = time.monotonic()
            for row in (result.data if result else None) or []:
                uid = row["id"]
                name = row.get("display_name") or str(uid)
                _NAME_CACHE[uid] = (name, fetched_now)
                names[uid] = name
            for uid in missing:
                if uid not in names:
                    names[uid] = str(uid)

        return names

    def _get_partner(self, relationship_id: str, user_id: str):
        """Return (partner_user_id, partner_display_name) or (None, None)."""
        members = run_with_retry(
            lambda: (
                supabase_admin.table("relationship_members")
                .select("user_id")
                .eq("relationship_id", relationship_id)
                .neq("user_id", user_id)
                .limit(1)
                .execute()
            )
        )
        member_rows = (members.data if members else None) or []
        member_row = member_rows[0] if member_rows else None
        if not member_row:
            return None, None
        partner_id = member_row["user_id"]
        names = self._get_names([partner_id])
        return partner_id, names.get(partner_id) or "Partner"

    # ─── Assignment for today ──────────────────────────────────────────────

    def _get_or_create_today_assignment(self, relationship_id: str) -> dict:
        today = self._today()
        today_iso = today.isoformat()

        # Fetch assignment and its question+options in one embedded select.
        existing = run_with_retry(
            lambda: (
                supabase_admin.table("daily_question_assignments")
                .select("*, daily_question_bank(question, options)")
                .eq("relationship_id", relationship_id)
                .eq("question_date", today_iso)
                .limit(1)
                .execute()
            )
        )
        existing_rows = (existing.data if existing else None) or []
        existing_row = existing_rows[0] if existing_rows else None
        if existing_row:
            question_text, options = _extract_bank(existing_row)
            return {
                "id": existing_row["id"],
                "question_id": existing_row["question_id"],
                "question": question_text,
                "options": options,
            }

        # Pick an active question this relationship hasn't been assigned yet.
        assigned = run_with_retry(
            lambda: (
                supabase_admin.table("daily_question_assignments")
                .select("question_id")
                .eq("relationship_id", relationship_id)
                .execute()
            )
        )
        assigned_ids = {
            row["question_id"] for row in ((assigned.data if assigned else None) or [])
        }

        query = (
            supabase_admin.table("daily_question_bank")
            .select("id, question, options")
            .eq("is_active", True)
        )
        if assigned_ids:
            query = query.not_.in_("id", sorted(assigned_ids))
        result = run_with_retry(lambda: query.execute())
        candidates = (result.data if result else None) or []

        if not candidates:
            # Cycle restarts — any active question is fair game again.
            result = run_with_retry(
                lambda: (
                    supabase_admin.table("daily_question_bank")
                    .select("id, question, options")
                    .eq("is_active", True)
                    .execute()
                )
            )
            candidates = (result.data if result else None) or []

        if not candidates:
            raise HTTPException(
                status_code=404, detail="No active daily questions available."
            )

        chosen = random.choice(candidates)
        now_iso = self._now().isoformat()

        try:
            insert = run_with_retry(
                lambda: (
                    supabase_admin.table("daily_question_assignments")
                    .insert(
                        {
                            "relationship_id": relationship_id,
                            "question_id": chosen["id"],
                            "question_date": today_iso,
                            "created_at": now_iso,
                        }
                    )
                    .execute()
                )
            )
            insert_rows = (insert.data if insert else None) or []
            return {
                "id": insert_rows[0]["id"],
                "question_id": chosen["id"],
                "question": chosen["question"],
                "options": chosen.get("options"),
            }
        except Exception:
            # Unique (relationship_id, question_date) conflict — another
            # partner created it at the same time; re-select the existing row.
            existing = run_with_retry(
                lambda: (
                    supabase_admin.table("daily_question_assignments")
                    .select("*, daily_question_bank(question, options)")
                    .eq("relationship_id", relationship_id)
                    .eq("question_date", today_iso)
                    .limit(1)
                    .execute()
                )
            )
            existing_rows = (existing.data if existing else None) or []
            existing_row = existing_rows[0] if existing_rows else None
            if existing_row:
                question_text, options = _extract_bank(existing_row)
                return {
                    "id": existing_row["id"],
                    "question_id": existing_row["question_id"],
                    "question": question_text,
                    "options": options,
                }
            raise HTTPException(
                status_code=500, detail="Failed to create today's assignment."
            )

    # ─── Payload builder (privacy rule enforced here) ──────────────────────

    def _build_today_payload(self, assignment: dict, user_id: str, relationship_id: str) -> dict:
        assignment_id = assignment["id"]
        today_iso = self._today().isoformat()

        def fetch_answers():
            return run_with_retry(
                lambda: (
                    supabase_admin.table("daily_question_answers")
                    .select(
                        "assignment_id, relationship_id, user_id, answer, selected_option, created_at, updated_at"
                    )
                    .eq("assignment_id", assignment_id)
                    .execute()
                )
            )

        with ThreadPoolExecutor(max_workers=3) as pool:
            answers_fut = pool.submit(fetch_answers)
            partner_fut = pool.submit(self._get_partner, relationship_id, user_id)
            my_name_fut = pool.submit(self._get_names, [user_id])

            answers_result = answers_fut.result()
            partner_id, partner_name = partner_fut.result()
            my_names = my_name_fut.result()

        rows = (answers_result.data if answers_result else None) or []
        by_user = {row["user_id"]: row for row in rows}

        my_row = by_user.get(user_id)
        partner_row = by_user.get(partner_id) if partner_id else None

        partner_answered = partner_row is not None
        revealed = bool(my_row and partner_row)

        answers = []
        if revealed:
            names = {
                user_id: my_names.get(user_id, ""),
                partner_id: partner_name or "",
            }
            for uid in (user_id, partner_id):
                row = by_user[uid]
                answers.append(
                    {
                        "user_id": uid,
                        "name": names.get(uid, ""),
                        "is_me": uid == user_id,
                        "answer": row["answer"],
                        "selected_option": row.get("selected_option"),
                        "updated_at": row["updated_at"],
                    }
                )

        return {
            "assignment_id": assignment_id,
            "date": today_iso,
            "question": assignment["question"],
            "options": assignment.get("options"),
            "partner_name": partner_name,
            "my_answer": (
                {
                    "answer": my_row["answer"],
                    "selected_option": my_row.get("selected_option"),
                    "updated_at": my_row["updated_at"],
                }
                if my_row
                else None
            ),
            "partner_answered": partner_answered,
            "revealed": revealed,
            "answers": answers,
        }

    # ─── Endpoints ─────────────────────────────────────────────────────────

    def get_today(self, user_id: str, relationship_id: str) -> dict:
        assignment = self._get_or_create_today_assignment(relationship_id)
        return self._build_today_payload(assignment, user_id, relationship_id)

    def submit_answer(
        self,
        user_id: str,
        relationship_id: str,
        answer: str = "",
        selected_option: Optional[str] = None,
    ) -> dict:
        assignment = self._get_or_create_today_assignment(relationship_id)
        assignment_id = assignment["id"]
        options = assignment.get("options")

        note = (answer or "").strip()
        if len(note) > 2000:
            raise HTTPException(
                status_code=422, detail="Answer must be at most 2000 characters"
            )

        if options:
            if selected_option is None or selected_option not in options:
                raise HTTPException(status_code=422, detail="Pick one of the options")
            option_to_save = selected_option
            answer_to_save = note
        else:
            if selected_option is not None:
                raise HTTPException(
                    status_code=422, detail="This question does not have options"
                )
            if not note:
                raise HTTPException(status_code=422, detail="Answer cannot be empty")
            option_to_save = None
            answer_to_save = note

        with ThreadPoolExecutor(max_workers=2) as pool:
            answers_fut = pool.submit(
                lambda: run_with_retry(
                    lambda: (
                        supabase_admin.table("daily_question_answers")
                        .select("user_id")
                        .eq("assignment_id", assignment_id)
                        .execute()
                    )
                )
            )
            partner_fut = pool.submit(self._get_partner, relationship_id, user_id)
            answers_result = answers_fut.result()
            partner_id, _ = partner_fut.result()

        answered_users = {
            row["user_id"]
            for row in ((answers_result.data if answers_result else None) or [])
        }
        if partner_id and user_id in answered_users and partner_id in answered_users:
            raise HTTPException(
                status_code=409,
                detail="Already revealed, answers are locked.",
            )

        now_iso = self._now().isoformat()

        # Upsert on (assignment_id, user_id): update answer, selected_option, and updated_at.
        updated = run_with_retry(
            lambda: (
                supabase_admin.table("daily_question_answers")
                .update(
                    {
                        "answer": answer_to_save,
                        "selected_option": option_to_save,
                        "updated_at": now_iso,
                    }
                )
                .eq("assignment_id", assignment_id)
                .eq("user_id", user_id)
                .execute()
            )
        )
        if not (updated and updated.data):
            run_with_retry(
                lambda: (
                    supabase_admin.table("daily_question_answers")
                    .insert(
                        {
                            "assignment_id": assignment_id,
                            "relationship_id": relationship_id,
                            "user_id": user_id,
                            "answer": answer_to_save,
                            "selected_option": option_to_save,
                            "created_at": now_iso,
                            "updated_at": now_iso,
                        }
                    )
                    .execute()
                )
            )

        return self._build_today_payload(assignment, user_id, relationship_id)

    def get_history(
        self,
        user_id: str,
        relationship_id: str,
        limit: int = 20,
        offset: int = 0,
    ) -> dict:
        today = self._today()
        today_iso = today.isoformat()

        def fetch_page():
            return run_with_retry(
                lambda: (
                    supabase_admin.table("daily_question_assignments")
                    .select("id, question_id, question_date, daily_question_bank(question, options)")
                    .eq("relationship_id", relationship_id)
                    .lt("question_date", today_iso)
                    .order("question_date", desc=True)
                    .range(offset, offset + limit)
                    .execute()
                )
            )

        def fetch_past_ids():
            return run_with_retry(
                lambda: (
                    supabase_admin.table("daily_question_assignments")
                    .select("id")
                    .eq("relationship_id", relationship_id)
                    .lt("question_date", today_iso)
                    .execute()
                )
            )

        def fetch_all_answers():
            return run_with_retry(
                lambda: (
                    supabase_admin.table("daily_question_answers")
                    .select("assignment_id, user_id, answer, selected_option, updated_at")
                    .eq("relationship_id", relationship_id)
                    .execute()
                )
            )

        with ThreadPoolExecutor(max_workers=4) as pool:
            page_fut = pool.submit(fetch_page)
            past_ids_fut = pool.submit(fetch_past_ids)
            all_answers_fut = pool.submit(fetch_all_answers)
            partner_fut = pool.submit(self._get_partner, relationship_id, user_id)

            assignments_result = page_fut.result()
            past_ids_result = past_ids_fut.result()
            all_answers_result = all_answers_fut.result()
            partner_id, partner_name = partner_fut.result()

        fetched = (assignments_result.data if assignments_result else None) or []
        has_more = len(fetched) > limit
        assignments = fetched[:limit]

        past_ids = {
            row["id"] for row in ((past_ids_result.data if past_ids_result else None) or [])
        }
        answers_by_assignment: dict[str, list[dict]] = {}
        for row in (all_answers_result.data if all_answers_result else None) or []:
            answers_by_assignment.setdefault(row["assignment_id"], []).append(row)

        answered_together = 0
        if partner_id:
            for aid in past_ids:
                users_for_day = {r["user_id"] for r in answers_by_assignment.get(aid, [])}
                if user_id in users_for_day and partner_id in users_for_day:
                    answered_together += 1

        if not assignments:
            return {
                "items": [],
                "has_more": False,
                "answered_together": answered_together,
            }

        user_ids = {user_id}
        if partner_id:
            user_ids.add(partner_id)
        for a in assignments:
            for row in answers_by_assignment.get(a["id"], []):
                user_ids.add(row["user_id"])
        names = self._get_names(user_ids)
        if partner_id and partner_name:
            names.setdefault(partner_id, partner_name)

        items = []
        for a in assignments:
            question_text, options = _extract_bank(a)
            rows = answers_by_assignment.get(a["id"], [])
            by_user = {row["user_id"]: row for row in rows}
            revealed = bool(
                partner_id and user_id in by_user and partner_id in by_user
            )
            my_row = by_user.get(user_id)

            answers = []
            if revealed:
                for uid in (user_id, partner_id):
                    row = by_user[uid]
                    answers.append(
                        {
                            "user_id": uid,
                            "name": names.get(uid, ""),
                            "is_me": uid == user_id,
                            "answer": row["answer"],
                            "selected_option": row.get("selected_option"),
                            "updated_at": row["updated_at"],
                        }
                    )

            items.append(
                {
                    "date": a["question_date"],
                    "question": question_text,
                    "options": options,
                    "revealed": revealed,
                    "my_answer": (
                        {
                            "answer": my_row["answer"],
                            "selected_option": my_row.get("selected_option"),
                        }
                        if my_row
                        else None
                    ),
                    "answers": answers,
                }
            )

        return {
            "items": items,
            "has_more": has_more,
            "answered_together": answered_together,
        }


daily_question_service = DailyQuestionService()
