from fastapi import APIRouter
from app.api.v1.endpoints import auth, relationships, affection

router = APIRouter(prefix="/api/v1")

router.include_router(auth.router)
router.include_router(relationships.router)
router.include_router(affection.router)
