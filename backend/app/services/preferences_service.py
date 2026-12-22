from datetime import datetime, timezone
from fastapi import HTTPException
from app.db.client import supabase_admin
from app.db.retry import run_with_retry
from app.schemas.preferences import ThemePrefs


class PreferencesService:

    # ─── Get theme ─────────────────────────────────────────────────────────

    def get_theme(self, user_id: str) -> dict | None:
        query = (
            supabase_admin.table("user_preferences")
            .select("theme, updated_at")
            .eq("user_id", user_id)
            .maybe_single()
        )
        result = run_with_retry(lambda: query.execute())
        if not result.data:
            return None
        return {
            "theme": result.data[0]["theme"],
            "updated_at": result.data[0]["updated_at"],
        }

    # ─── Upsert theme ──────────────────────────────────────────────────────

    def upsert_theme(self, user_id: str, theme: ThemePrefs) -> dict:
        now = datetime.now(timezone.utc).isoformat()
        payload = {
            "user_id": user_id,
            "theme": theme.model_dump(),
            "updated_at": now,
        }
        result = run_with_retry(
            lambda: supabase_admin.table("user_preferences").upsert(payload).execute()
        )
        if not result.data:
            raise HTTPException(status_code=500, detail="Failed to save theme.")
        row = result.data[0]
        return {
            "theme": row["theme"],
            "updated_at": row["updated_at"],
        }

    # ─── Delete theme ──────────────────────────────────────────────────────

    def delete_theme(self, user_id: str) -> None:
        run_with_retry(
            lambda: supabase_admin.table("user_preferences")
            .delete()
            .eq("user_id", user_id)
            .execute()
        )


preferences_service = PreferencesService()
