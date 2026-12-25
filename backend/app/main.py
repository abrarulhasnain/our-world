from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.router import router
from app.core.config import get_settings

settings = get_settings()

app = FastAPI(
    title="Our World API",
    version="1.0.0",
    docs_url="/docs" if settings.app_env == "development" else None,
    redoc_url="/redoc" if settings.app_env == "development" else None,
)

# CORS is configurable via CORS_ORIGINS (comma separated).
# When the frontend is served from the same Vercel domain as the API
# (VITE_API_URL=/api/v1), requests are same-origin and CORS is not even
# triggered. The list below is a safe default for local dev + common hosts.
import os as _os

_cors_raw = _os.getenv("CORS_ORIGINS", "")
if _cors_raw:
    _cors_origins = [o.strip() for o in _cors_raw.split(",") if o.strip()]
else:
    _cors_origins = [
        "http://localhost:5173",
        "http://localhost:3000",
    ]

# `allow_credentials=True` is incompatible with a wildcard origin, so only
# enable credentials when explicit origins are configured.
_allow_credentials = _cors_origins != ["*"]

# The deployed frontend and API share an origin, so production does not need
# CORS middleware. Keeping it out of production also lets Vercel promote the
# built frontend files to its CDN instead of bundling them into the function.
# Local development still gets the configurable CORS policy.
if settings.app_env != "production":
    app.add_middleware(
        CORSMiddleware,
        allow_origins=_cors_origins,
        allow_credentials=_allow_credentials,
        allow_methods=["*"],
        allow_headers=["*"],
    )

app.include_router(router)


@app.get("/health")
async def health_check():
    return {"status": "ok", "env": settings.app_env}
