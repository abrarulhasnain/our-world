"""Vercel entrypoint for the Our World FastAPI application and frontend.

Vercel detects FastAPI from requirements.txt and loads the top-level ``app``
from this file. The backend package uses absolute ``app`` imports, so make
``backend/`` importable first. Vercel runs this ASGI app for all requests;
API path operations take precedence over the frontend fallback.
"""

import os
import sys

_ROOT = os.path.dirname(os.path.abspath(__file__))
_BACKEND = os.path.join(_ROOT, "backend")
if _BACKEND not in sys.path:
    sys.path.insert(0, _BACKEND)

from app.main import app  # noqa: E402,F401
from fastapi import HTTPException  # noqa: E402


# Keep unknown API paths in FastAPI so they return JSON errors instead of
# being treated as SPA navigations by the frontend fallback.
@app.api_route(
    "/api/{path:path}",
    methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    include_in_schema=False,
)
async def api_not_found(path: str):
    raise HTTPException(status_code=404, detail="Not Found")


# Vercel runs the Vite build from pyproject.toml before deploying. Vite writes
# to the repository-root dist directory expected by Vercel's FastAPI collector.
# The static configuration in pyproject.toml promotes these public files to
# its CDN; check_dir=False allows import before that build has run.
app.frontend(
    "/",
    directory="dist",
    fallback="index.html",
    check_dir=False,
)
