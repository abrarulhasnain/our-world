from fastapi import APIRouter
from app.api.v1.endpoints import time_capsules as time_capsules_router
from app.api.v1.endpoints import ai as ai_router
from app.api.v1.endpoints import (
    auth, relationships, affection, memories,
    media, communication, know_me, future_plans,
    treats, calendar, dictionary, daily_questions,
    preferences, chat_import,
)

router = APIRouter(prefix="/api/v1")

router.include_router(ai_router.router, tags=["AI"])
router.include_router(time_capsules_router.router, tags=["Time Capsules"])
router.include_router(auth.router)
router.include_router(relationships.router)
router.include_router(affection.router)
router.include_router(memories.router)
router.include_router(media.router)
router.include_router(communication.router)
router.include_router(know_me.router)
router.include_router(future_plans.router)
router.include_router(treats.router)
router.include_router(calendar.router)
router.include_router(dictionary.router)
router.include_router(daily_questions.router)
router.include_router(preferences.router)
router.include_router(chat_import.router)
