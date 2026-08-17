from datetime import datetime, timezone
from fastapi import HTTPException
from app.db.client import supabase_admin
from app.core.config import get_settings

settings = get_settings()


class MediaService:

    def get_upload_url(
        self, user_id: str, relationship_id: str, filename: str, media_type: str
    ) -> dict:
        """
        Generates a signed upload URL for Supabase Storage.
        Frontend uploads directly to storage using this URL.
        """
        ext = filename.rsplit(".", 1)[-1] if "." in filename else "bin"
        path = f"{relationship_id}/{user_id}/{datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S')}_{filename}"

        bucket = "memories"

        try:
            response = supabase_admin.storage.from_(bucket).create_signed_upload_url(path)
            return {
                "upload_url": response.get("signedURL") or response.get("signed_url"),
                "storage_path": path,
                "bucket": bucket,
            }
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to generate upload URL: {str(e)}")

    def register_media(
        self,
        user_id: str,
        relationship_id: str,
        storage_path: str,
        original_filename: str,
        mime_type: str,
        file_size: int,
        media_type: str,
    ) -> dict:
        """
        After frontend uploads the file, register its metadata in the database.
        """
        result = supabase_admin.table("media").insert({
            "relationship_id": relationship_id,
            "uploaded_by": user_id,
            "storage_path": storage_path,
            "original_filename": original_filename,
            "mime_type": mime_type,
            "file_size": file_size,
            "media_type": media_type,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }).execute()

        if not result.data:
            raise HTTPException(status_code=500, detail="Failed to register media.")

        return result.data[0]

    def attach_media_to_memory(
        self, memory_id: str, media_id: str, display_order: int = 0
    ) -> dict:
        try:
            result = supabase_admin.table("memory_media").insert({
                "memory_id": memory_id,
                "media_id": media_id,
                "display_order": display_order,
            }).execute()
            return result.data[0]
        except Exception:
            raise HTTPException(status_code=409, detail="Media already attached.")

    def get_memory_media(self, memory_id: str) -> list:
        result = (
            supabase_admin.table("memory_media")
            .select("*, media(*)")
            .eq("memory_id", memory_id)
            .order("display_order")
            .execute()
        )
        return result.data or []

    def get_signed_url(self, storage_path: str, bucket: str = "memories") -> str:
        """Returns a temporary signed URL to view/download a file."""
        try:
            response = supabase_admin.storage.from_(bucket).create_signed_url(
                storage_path, expires_in=3600
            )
            return response.get("signedURL") or response.get("signed_url", "")
        except Exception:
            return ""


media_service = MediaService()
