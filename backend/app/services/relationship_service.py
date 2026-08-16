import secrets
from datetime import datetime, timezone, timedelta
from fastapi import HTTPException, status
from app.db.client import supabase_admin
from app.schemas.relationships import RelationshipCreate


class RelationshipService:

    def get_relationship_for_user(self, user_id: str) -> dict | None:
        try:
            member = (
                supabase_admin.table("relationship_members")
                .select("relationship_id")
                .eq("user_id", user_id)
                .maybe_single()
                .execute()
            )
            if not member or not member.data:
                return None
            relationship = (
                supabase_admin.table("relationships")
                .select("*")
                .eq("id", member.data["relationship_id"])
                .maybe_single()
                .execute()
            )
            return relationship.data if relationship else None
        except Exception:
            return None

    def create_relationship(self, user_id: str, data: RelationshipCreate) -> dict:
        existing = self.get_relationship_for_user(user_id)
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="You already belong to a relationship.",
            )
        now = datetime.now(timezone.utc).isoformat()
        rel = supabase_admin.table("relationships").insert({
            "relationship_name": data.relationship_name,
            "anniversary_date": str(data.anniversary_date) if data.anniversary_date else None,
            "created_at": now,
            "updated_at": now,
        }).execute()
        if not rel.data:
            raise HTTPException(status_code=500, detail="Failed to create relationship")
        relationship_id = rel.data[0]["id"]
        supabase_admin.table("relationship_members").insert({
            "relationship_id": relationship_id,
            "user_id": user_id,
            "joined_at": now,
        }).execute()
        supabase_admin.table("relationship_settings").insert({
            "relationship_id": relationship_id,
            "timezone": "Asia/Karachi",
            "default_currency": "PKR",
            "anniversary_enabled": True,
            "created_at": now,
            "updated_at": now,
        }).execute()
        return rel.data[0]

    def create_invite(self, user_id: str) -> dict:
        relationship = self.get_relationship_for_user(user_id)
        if not relationship:
            raise HTTPException(status_code=404, detail="You do not have a relationship yet.")
        members = (
            supabase_admin.table("relationship_members")
            .select("id")
            .eq("relationship_id", relationship["id"])
            .execute()
        )
        if len(members.data) >= 2:
            raise HTTPException(status_code=409, detail="Relationship already has two partners.")
        code = secrets.token_urlsafe(12)
        expires_at = (datetime.now(timezone.utc) + timedelta(days=7)).isoformat()
        supabase_admin.table("relationship_invites").insert({
            "relationship_id": relationship["id"],
            "created_by": user_id,
            "invite_code": code,
            "expires_at": expires_at,
            "used": False,
        }).execute()
        return {"invite_code": code, "expires_at": expires_at}

    def accept_invite(self, user_id: str, invite_code: str) -> dict:
        existing = self.get_relationship_for_user(user_id)
        if existing:
            raise HTTPException(status_code=409, detail="You already belong to a relationship.")
        try:
            invite = (
                supabase_admin.table("relationship_invites")
                .select("*")
                .eq("invite_code", invite_code)
                .eq("used", False)
                .maybe_single()
                .execute()
            )
            if not invite or not invite.data:
                raise HTTPException(status_code=404, detail="Invalid or expired invite code.")
        except HTTPException:
            raise
        except Exception:
            raise HTTPException(status_code=404, detail="Invalid or expired invite code.")
        expires_at = datetime.fromisoformat(invite.data["expires_at"].replace("Z", "+00:00"))
        if datetime.now(timezone.utc) > expires_at:
            raise HTTPException(status_code=410, detail="This invite has expired.")
        if invite.data["created_by"] == user_id:
            raise HTTPException(status_code=400, detail="You cannot accept your own invite.")
        now = datetime.now(timezone.utc).isoformat()
        supabase_admin.table("relationship_members").insert({
            "relationship_id": invite.data["relationship_id"],
            "user_id": user_id,
            "joined_at": now,
        }).execute()
        supabase_admin.table("relationship_invites").update({"used": True}).eq(
            "invite_code", invite_code
        ).execute()
        try:
            relationship = (
                supabase_admin.table("relationships")
                .select("*")
                .eq("id", invite.data["relationship_id"])
                .maybe_single()
                .execute()
            )
            return relationship.data if relationship else {}
        except Exception:
            return {}

    def get_partner(self, user_id: str, relationship_id: str) -> dict | None:
        try:
            members = (
                supabase_admin.table("relationship_members")
                .select("user_id")
                .eq("relationship_id", relationship_id)
                .neq("user_id", user_id)
                .maybe_single()
                .execute()
            )
            if not members or not members.data:
                return None
            profile = (
                supabase_admin.table("profiles")
                .select("id, display_name, avatar_url")
                .eq("id", members.data["user_id"])
                .maybe_single()
                .execute()
            )
            return profile.data if profile else None
        except Exception:
            return None


relationship_service = RelationshipService()
