from supabase import create_client, Client
from app.core.config import get_settings

settings = get_settings()


def get_supabase_client() -> Client:
    """Publishable key client — for regular operations."""
    return create_client(settings.supabase_url, settings.supabase_publishable_key)


def get_supabase_admin() -> Client:
    """Secret key client — bypasses RLS, backend only."""
    return create_client(settings.supabase_url, settings.supabase_secret_key)


# Single shared admin client used across all services
supabase_admin: Client = get_supabase_admin()
