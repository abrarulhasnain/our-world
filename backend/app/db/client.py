import httpx
from supabase import create_client, Client, ClientOptions
from app.core.config import get_settings

settings = get_settings()


def _make_client_options() -> ClientOptions:
    return ClientOptions(
        httpx_client=httpx.Client(
            http2=False,
            timeout=httpx.Timeout(20.0, connect=10.0),
            limits=httpx.Limits(max_connections=20, max_keepalive_connections=10),
        )
    )


def get_supabase_client() -> Client:
    """Publishable key client — for regular operations."""
    return create_client(
        settings.supabase_url,
        settings.supabase_publishable_key,
        options=_make_client_options(),
    )


def get_supabase_admin() -> Client:
    """Secret key client — bypasses RLS, backend only."""
    return create_client(
        settings.supabase_url,
        settings.supabase_secret_key,
        options=_make_client_options(),
    )


# Single shared admin client used across all services
supabase_admin: Client = get_supabase_admin()
