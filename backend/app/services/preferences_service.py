from datetime import datetime, timezone
from fastapi import HTTPException
from app.db.client import supabase_admin
from app.db.retry import run_with_retry
from app.schemas.preferences import ThemePrefs


class PreferencesService:

    @staticmethod
    def _first_row(data) -> dict | None:
        """Normalize PostgREST responses from list and maybe_single queries."""
        if isinstance(data, list):
            return data[0] if data and isinstance(data[0], dict) else None
        return data if isinstance(data, dict) else None

    # ─── Get theme ─────────────────────────────────────────────────────────

    def get_theme(self, user_id: str) -> dict | None:
        query = (
            supabase_admin.table("user_preferences")
            .select("theme, updated_at")
            .eq("user_id", user_id)
            .maybe_single()
        )
        result = run_with_retry(lambda: query.execute())
        row = self._first_row(getattr(result, "data", None))
        if row is None:
            return None
        return {
            "theme": row.get("theme"),
            "updated_at": row.get("updated_at"),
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
        row = self._first_row(getattr(result, "data", None))
        if row is None:
            raise HTTPException(status_code=500, detail="Failed to save theme.")
        return {
            "theme": row.get("theme"),
            "updated_at": row.get("updated_at"),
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
