"""
Vercel serverless entrypoint for the Our World FastAPI backend.

Vercel's Python runtime detects a top-level `app` object in a recognized
entrypoint (app.py / index.py / main.py / ...) and serves it as an ASGI
function, forwarding the full request path to FastAPI's router.

The application package lives in `backend/app` and uses absolute
`from app...` imports, so we make the `backend/` directory importable
before importing the app.
"""

import os
import sys

_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_BACKEND = os.path.join(_ROOT, "backend")
if _BACKEND not in sys.path:
    sys.path.insert(0, _BACKEND)

from app.main import app  # noqa: E402,F401
