"""
Vercel serverless entrypoint for the Our World FastAPI backend.

Vercel auto-detects FastAPI (from `fastapi` in requirements.txt) and serves
this module as a single ASGI function, forwarding the full request path to
FastAPI's router. The application package lives in `backend/app` and uses
absolute `from app...` imports, so we make `backend/` importable first.
"""

import os
import sys

_ROOT = os.path.dirname(os.path.abspath(__file__))
_BACKEND = os.path.join(_ROOT, "backend")
if _BACKEND not in sys.path:
    sys.path.insert(0, _BACKEND)

from app.main import app  # noqa: E402,F401
