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

# The frontend is built by vercel.json into frontend/dist. check_dir=False
# allows the Python app to be imported before the frontend build has run.
app.frontend(
    "/",
    directory="frontend/dist",
    fallback="index.html",
    check_dir=False,
)
