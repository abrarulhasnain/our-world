from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    # Supabase
    supabase_url: str
    supabase_publishable_key: str
    supabase_secret_key: str
    database_url: str

    # App
    app_env: str = "development"
    secret_key: str = "change-in-production"

    # AI
    groq_api_key: str = ""
    groq_model: str = "llama-3.1-8b-instant"

    # Google OAuth
    google_client_id: str = ""
    google_client_secret: str = ""

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
