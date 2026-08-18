from datetime import datetime, timezone, timedelta
from typing import List, Optional
from fastapi import HTTPException
from app.db.client import supabase_admin
from app.schemas.communication import (
    IssueCreate, IssueRespond, MisunderstandingCreate,
    PerspectiveSubmit, MisunderstandingResolve, CheckinCreate,
    AppreciationCreate, ApologyCreate, EmotionalDraftCreate,
    MoodLog, TalkRequestCreate, LoveLetterCreate
)

MOOD_EMOJIS = {
    "happy": "😊", "loved": "🥰", "peaceful": "😌",
    "sad": "😔", "frustrated": "😤", "anxious": "😰",
    "tired": "😴", "unwell": "🤒", "numb": "😶", "excited": "⚡"
}

XP_VALUES = {
    "checkin_complete": 8,
    "issue_resolved": 10,
    "apology_sent": 7,
    "appreciation_sent": 5,
    "mood_logged": 2,
    "love_letter_sent": 8,
}


class CommunicationService:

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

    # ─── Something Bothered Me ─────────────────────────────────────────────

    def create_issue(self, user_id: str, relationship_id: str, data: IssueCreate) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = supabase_admin.table("relationship_issues").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "title": data.title,
            "what_happened": data.what_happened,
            "how_it_felt": data.how_it_felt,
            "what_i_wish": data.what_i_wish,
            "status": "private",
            "created_at": now,
            "updated_at": now,
        }).execute()
        return result.data[0]

    def share_issue(self, user_id: str, issue_id: str) -> dict:
        issue = self._get_issue(issue_id, user_id)
        if issue["created_by"] != user_id:
            raise HTTPException(status_code=403, detail="Only creator can share this.")
        result = supabase_admin.table("relationship_issues").update({
            "status": "shared",
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }).eq("id", issue_id).execute()
        return result.data[0]

    def respond_to_issue(self, user_id: str, issue_id: str, data: IssueRespond) -> dict:
        issue = self._get_issue(issue_id, user_id)
        if issue["status"] not in ("shared", "discussing"):
            raise HTTPException(status_code=400, detail="Issue is not shared yet.")
        result = supabase_admin.table("relationship_issues").update({
            "response": data.response,
            "responded_by": user_id,
            "status": "discussing",
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }).eq("id", issue_id).execute()
        return result.data[0]

    def resolve_issue(self, user_id: str, issue_id: str) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        issue = self._get_issue(issue_id, user_id)
        result = supabase_admin.table("relationship_issues").update({
            "status": "resolved",
            "resolved_at": now,
            "updated_at": now,
        }).eq("id", issue_id).execute()
        self._add_xp(user_id, issue["relationship_id"], "issue_resolved", issue_id)
        return result.data[0]

    def get_issues(self, user_id: str, relationship_id: str, status: str = None) -> List[dict]:
        query = (
            supabase_admin.table("relationship_issues")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("created_at", desc=True)
        )
        result = query.execute()
        issues = result.data or []
        filtered = []
        for issue in issues:
            if issue["status"] == "private" and issue["created_by"] != user_id:
                continue
            if status and issue["status"] != status:
                continue
            filtered.append(issue)
        return filtered

    def _get_issue(self, issue_id: str, user_id: str) -> dict:
        try:
            result = (
                supabase_admin.table("relationship_issues")
                .select("*")
                .eq("id", issue_id)
                .maybe_single()
                .execute()
            )
        except Exception:
            raise HTTPException(status_code=404, detail="Issue not found.")
        if not result or not result.data:
            raise HTTPException(status_code=404, detail="Issue not found.")
        return result.data

    # ─── Misunderstanding Resolver ─────────────────────────────────────────

    def create_misunderstanding(
        self, user_id: str, relationship_id: str, data: MisunderstandingCreate
    ) -> dict:
        result = supabase_admin.table("misunderstandings").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "title": data.title,
            "status": "pending",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        return result.data[0]

    def submit_perspective(
        self, user_id: str, misunderstanding_id: str, data: PerspectiveSubmit
    ) -> dict:
        mis = self._get_misunderstanding(misunderstanding_id)
        if mis["status"] == "revealed":
            raise HTTPException(status_code=400, detail="Perspectives already revealed.")

        try:
            result = supabase_admin.table("misunderstanding_perspectives").insert({
                "misunderstanding_id": misunderstanding_id,
                "user_id": user_id,
                "perspective": data.perspective,
                "created_at": datetime.now(timezone.utc).isoformat(),
            }).execute()
        except Exception:
            raise HTTPException(status_code=409, detail="You already submitted your perspective.")

        # Check if both submitted
        perspectives = (
            supabase_admin.table("misunderstanding_perspectives")
            .select("user_id")
            .eq("misunderstanding_id", misunderstanding_id)
            .execute()
        )
        if len(perspectives.data or []) >= 2:
            supabase_admin.table("misunderstandings").update(
                {"status": "both_submitted"}
            ).eq("id", misunderstanding_id).execute()

        return result.data[0]

    def reveal_perspectives(self, user_id: str, misunderstanding_id: str) -> dict:
        mis = self._get_misunderstanding(misunderstanding_id)
        if mis["status"] not in ("both_submitted",):
            raise HTTPException(
                status_code=400,
                detail="Both partners must submit before revealing.",
            )
        now = datetime.now(timezone.utc).isoformat()
        supabase_admin.table("misunderstanding_perspectives").update(
            {"revealed_at": now}
        ).eq("misunderstanding_id", misunderstanding_id).execute()
        supabase_admin.table("misunderstandings").update(
            {"status": "revealed"}
        ).eq("id", misunderstanding_id).execute()
        perspectives = (
            supabase_admin.table("misunderstanding_perspectives")
            .select("*")
            .eq("misunderstanding_id", misunderstanding_id)
            .execute()
        )
        return {"misunderstanding": mis, "perspectives": perspectives.data or []}

    def resolve_misunderstanding(
        self, user_id: str, misunderstanding_id: str, data: MisunderstandingResolve
    ) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = supabase_admin.table("misunderstandings").update({
            "status": "resolved",
            "what_we_learned": data.what_we_learned,
            "resolved_at": now,
        }).eq("id", misunderstanding_id).execute()
        self._add_xp(user_id, result.data[0]["relationship_id"], "issue_resolved", misunderstanding_id)
        return result.data[0]

    def get_misunderstandings(self, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("misunderstandings")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("created_at", desc=True)
            .execute()
        )
        return result.data or []

    def _get_misunderstanding(self, misunderstanding_id: str) -> dict:
        try:
            result = (
                supabase_admin.table("misunderstandings")
                .select("*")
                .eq("id", misunderstanding_id)
                .maybe_single()
                .execute()
            )
        except Exception:
            raise HTTPException(status_code=404, detail="Not found.")
        if not result or not result.data:
            raise HTTPException(status_code=404, detail="Not found.")
        return result.data

    # ─── Check-ins ─────────────────────────────────────────────────────────

    def create_checkin(
        self, user_id: str, relationship_id: str, data: CheckinCreate
    ) -> dict:
        try:
            result = supabase_admin.table("checkins").insert({
                "relationship_id": relationship_id,
                "user_id": user_id,
                "checkin_date": data.checkin_date.isoformat(),
                "what_went_well": data.what_went_well,
                "what_bothered": data.what_bothered,
                "what_made_happy": data.what_made_happy,
                "improvement": data.improvement,
                "additional_note": data.additional_note,
                "created_at": datetime.now(timezone.utc).isoformat(),
            }).execute()
        except Exception:
            raise HTTPException(
                status_code=409,
                detail="You already submitted a check-in for this date.",
            )
        self._add_xp(user_id, relationship_id, "checkin_complete", result.data[0]["id"])
        return result.data[0]

    def get_checkins(self, relationship_id: str, user_id: str = None) -> List[dict]:
        query = (
            supabase_admin.table("checkins")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("checkin_date", desc=True)
        )
        if user_id:
            query = query.eq("user_id", user_id)
        result = query.execute()
        return result.data or []

    # ─── Appreciations ─────────────────────────────────────────────────────

    def create_appreciation(
        self, user_id: str, relationship_id: str, data: AppreciationCreate
    ) -> dict:
        partner_id = self._get_partner_id(user_id, relationship_id)
        result = supabase_admin.table("appreciations").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "recipient_id": partner_id,
            "title": data.title,
            "message": data.message,
            "unlock_at": data.unlock_at.isoformat() if data.unlock_at else None,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        self._add_xp(user_id, relationship_id, "appreciation_sent", result.data[0]["id"])
        return result.data[0]

    def get_appreciations(self, relationship_id: str, user_id: str) -> List[dict]:
        result = (
            supabase_admin.table("appreciations")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("created_at", desc=True)
            .execute()
        )
        now = datetime.now(timezone.utc)
        accessible = []
        for a in result.data or []:
            if a["created_by"] == user_id:
                accessible.append(a)
            elif not a.get("unlock_at"):
                accessible.append(a)
            else:
                unlock = datetime.fromisoformat(a["unlock_at"].replace("Z", "+00:00"))
                if now >= unlock:
                    accessible.append(a)
        return accessible

    # ─── Apology Builder ───────────────────────────────────────────────────

    def create_apology(
        self, user_id: str, relationship_id: str, data: ApologyCreate
    ) -> dict:
        partner_id = self._get_partner_id(user_id, relationship_id)
        result = supabase_admin.table("apologies").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "recipient_id": partner_id,
            "what_happened": data.what_happened,
            "my_role": data.my_role,
            "perceived_impact": data.perceived_impact,
            "apology": data.apology,
            "commitment": data.commitment,
            "need_from_partner": data.need_from_partner,
            "status": "draft",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        return result.data[0]

    def send_apology(self, user_id: str, apology_id: str) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = supabase_admin.table("apologies").update({
            "status": "sent",
            "sent_at": now,
        }).eq("id", apology_id).eq("created_by", user_id).execute()
        if not result.data:
            raise HTTPException(status_code=404, detail="Apology not found.")
        self._add_xp(user_id, result.data[0]["relationship_id"], "apology_sent", apology_id)
        return result.data[0]

    def get_apologies(self, relationship_id: str, user_id: str) -> List[dict]:
        result = (
            supabase_admin.table("apologies")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("created_at", desc=True)
            .execute()
        )
        accessible = []
        for a in result.data or []:
            if a["created_by"] == user_id:
                accessible.append(a)
            elif a["status"] != "draft":
                accessible.append(a)
        return accessible

    # ─── Invisible Mode ────────────────────────────────────────────────────

    def create_draft(
        self, user_id: str, relationship_id: str, data: EmotionalDraftCreate
    ) -> dict:
        available_at = datetime.now(timezone.utc) + timedelta(hours=24)
        result = supabase_admin.table("emotional_drafts").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "content": data.content,
            "available_at": available_at.isoformat(),
            "status": "waiting",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        return result.data[0]

    def get_my_drafts(self, user_id: str, relationship_id: str) -> List[dict]:
        now = datetime.now(timezone.utc).isoformat()
        result = (
            supabase_admin.table("emotional_drafts")
            .select("*")
            .eq("relationship_id", relationship_id)
            .eq("created_by", user_id)
            .in_("status", ["waiting", "ready"])
            .order("created_at", desc=True)
            .execute()
        )
        drafts = result.data or []
        for draft in drafts:
            if draft["status"] == "waiting" and draft["available_at"] <= now:
                supabase_admin.table("emotional_drafts").update(
                    {"status": "ready"}
                ).eq("id", draft["id"]).execute()
                draft["status"] = "ready"
        return drafts

    def share_draft(self, user_id: str, draft_id: str) -> dict:
        now = datetime.now(timezone.utc)
        try:
            draft = (
                supabase_admin.table("emotional_drafts")
                .select("*")
                .eq("id", draft_id)
                .eq("created_by", user_id)
                .maybe_single()
                .execute()
            )
        except Exception:
            raise HTTPException(status_code=404, detail="Draft not found.")
        if not draft or not draft.data:
            raise HTTPException(status_code=404, detail="Draft not found.")
        available = datetime.fromisoformat(
            draft.data["available_at"].replace("Z", "+00:00")
        )
        if now < available:
            remaining = int((available - now).total_seconds() / 3600)
            raise HTTPException(
                status_code=400,
                detail=f"Please wait {remaining} more hours before sharing.",
            )
        result = supabase_admin.table("emotional_drafts").update({
            "status": "shared",
            "shared_at": now.isoformat(),
        }).eq("id", draft_id).execute()
        return result.data[0]

    def delete_draft(self, user_id: str, draft_id: str):
        supabase_admin.table("emotional_drafts").update(
            {"status": "deleted"}
        ).eq("id", draft_id).eq("created_by", user_id).execute()

    # ─── Mood Check ────────────────────────────────────────────────────────

    def log_mood(self, user_id: str, relationship_id: str, data: MoodLog) -> dict:
        from datetime import date
        today = date.today().isoformat()
        now = datetime.now(timezone.utc).isoformat()

        # Update today's mood if already logged
        existing = (
            supabase_admin.table("mood_logs")
            .select("id")
            .eq("user_id", user_id)
            .eq("relationship_id", relationship_id)
            .eq("date", today)
            .execute()
        )

        if existing.data:
            result = supabase_admin.table("mood_logs").update({
                "mood": data.mood,
                "note": data.note,
                "logged_at": now,
            }).eq("id", existing.data[0]["id"]).execute()
        else:
            result = supabase_admin.table("mood_logs").insert({
                "relationship_id": relationship_id,
                "user_id": user_id,
                "mood": data.mood,
                "note": data.note,
                "logged_at": now,
                "date": today,
            }).execute()
            self._add_xp(user_id, relationship_id, "mood_logged", result.data[0]["id"])

        return {**result.data[0], "emoji": MOOD_EMOJIS.get(data.mood, "")}

    def get_current_moods(self, relationship_id: str) -> List[dict]:
        from datetime import date
        today = date.today().isoformat()
        result = (
            supabase_admin.table("mood_logs")
            .select("*")
            .eq("relationship_id", relationship_id)
            .eq("date", today)
            .execute()
        )
        moods = result.data or []
        for mood in moods:
            mood["emoji"] = MOOD_EMOJIS.get(mood["mood"], "")
        return moods

    def get_mood_history(self, user_id: str, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("mood_logs")
            .select("*")
            .eq("relationship_id", relationship_id)
            .eq("user_id", user_id)
            .order("date", desc=True)
            .limit(30)
            .execute()
        )
        moods = result.data or []
        for mood in moods:
            mood["emoji"] = MOOD_EMOJIS.get(mood["mood"], "")
        return moods

    # ─── Let's Talk ────────────────────────────────────────────────────────

    def create_talk_request(
        self, user_id: str, relationship_id: str, data: TalkRequestCreate
    ) -> dict:
        result = supabase_admin.table("talk_requests").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "topic": data.topic,
            "description": data.description,
            "suggested_time": data.suggested_time.isoformat() if data.suggested_time else None,
            "status": "pending",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()
        return result.data[0]

    def acknowledge_talk(self, user_id: str, talk_id: str) -> dict:
        result = supabase_admin.table("talk_requests").update(
            {"status": "acknowledged"}
        ).eq("id", talk_id).execute()
        if not result.data:
            raise HTTPException(status_code=404, detail="Talk request not found.")
        return result.data[0]

    def resolve_talk(self, user_id: str, talk_id: str) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = supabase_admin.table("talk_requests").update({
            "status": "resolved",
            "resolved_at": now,
        }).eq("id", talk_id).execute()
        if not result.data:
            raise HTTPException(status_code=404, detail="Talk request not found.")
        return result.data[0]

    def get_talk_requests(self, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("talk_requests")
            .select("*")
            .eq("relationship_id", relationship_id)
            .order("created_at", desc=True)
            .execute()
        )
        return result.data or []

    # ─── Love Letters ──────────────────────────────────────────────────────

    def create_letter(
        self, user_id: str, relationship_id: str, data: LoveLetterCreate
    ) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = supabase_admin.table("love_letters").insert({
            "relationship_id": relationship_id,
            "created_by": user_id,
            "recipient_id": data.recipient_id,
            "title": data.title,
            "content": data.content,
            "visibility": data.visibility,
            "unlock_at": data.unlock_at.isoformat() if data.unlock_at else None,
            "created_at": now,
            "sent_at": now if data.visibility == "sent" else None,
        }).execute()
        if data.visibility == "sent":
            self._add_xp(user_id, relationship_id, "love_letter_sent", result.data[0]["id"])
        return result.data[0]

    def send_letter(self, user_id: str, letter_id: str) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        result = supabase_admin.table("love_letters").update({
            "visibility": "sent",
            "sent_at": now,
        }).eq("id", letter_id).eq("created_by", user_id).execute()
        if not result.data:
            raise HTTPException(status_code=404, detail="Letter not found.")
        self._add_xp(user_id, result.data[0]["relationship_id"], "love_letter_sent", letter_id)
        return result.data[0]

    def get_letters(self, user_id: str, relationship_id: str) -> List[dict]:
        result = (
            supabase_admin.table("love_letters")
            .select("*")
            .eq("relationship_id", relationship_id)
            .is_("deleted_at", "null")
            .order("created_at", desc=True)
            .execute()
        )
        now = datetime.now(timezone.utc)
        accessible = []
        for letter in result.data or []:
            if letter["created_by"] == user_id:
                accessible.append(letter)
            elif letter["visibility"] == "sent":
                accessible.append(letter)
            elif letter["visibility"] == "scheduled" and letter.get("unlock_at"):
                unlock = datetime.fromisoformat(letter["unlock_at"].replace("Z", "+00:00"))
                if now >= unlock:
                    accessible.append(letter)
        return accessible

    def delete_letter(self, user_id: str, letter_id: str):
        supabase_admin.table("love_letters").update(
            {"deleted_at": datetime.now(timezone.utc).isoformat()}
        ).eq("id", letter_id).eq("created_by", user_id).execute()


communication_service = CommunicationService()
