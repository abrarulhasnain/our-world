from fastapi import APIRouter, Depends, Query
from typing import Optional
from app.core.dependencies import get_current_user_with_relationship
from app.schemas.dictionary import (
    DictionaryEntryCreate, DictionaryEntryUpdate,
    OurLanguageCreate, OurSongCreate, BannedWordCreate,
    LateNightThoughtCreate, WordPromiseCreate,
    OurPlaceCreate, ThingThatIsOursCreate
)
from app.models.common import APIResponse
from app.services.dictionary_service import dictionary_service

router = APIRouter(prefix="/dictionary", tags=["dictionary"])


# ─── Dictionary ────────────────────────────────────────────────────────────

@router.post("", response_model=APIResponse, status_code=201)
async def create_entry(
    data: DictionaryEntryCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = dictionary_service.create_entry(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Entry added to dictionary.")


@router.get("", response_model=APIResponse)
async def get_entries(
    category: Optional[str] = None,
    search: Optional[str] = None,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = dictionary_service.get_entries(
        current_user["relationship_id"], category, search
    )
    return APIResponse.ok(data=result)


@router.patch("/{entry_id}", response_model=APIResponse)
async def update_entry(
    entry_id: str,
    data: DictionaryEntryUpdate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = dictionary_service.update_entry(entry_id, current_user["id"], data)
    return APIResponse.ok(data=result, message="Entry updated.")


@router.delete("/{entry_id}", response_model=APIResponse)
async def delete_entry(
    entry_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    dictionary_service.delete_entry(entry_id, current_user["id"])
    return APIResponse.ok(message="Entry deleted.")


# ─── Our Language ──────────────────────────────────────────────────────────

@router.post("/language", response_model=APIResponse, status_code=201)
async def create_language_word(
    data: OurLanguageCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = dictionary_service.create_language_word(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Word added to our language.")


@router.get("/language", response_model=APIResponse)
async def get_language_words(
    category: Optional[str] = None,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = dictionary_service.get_language_words(
        current_user["relationship_id"], category
    )
    return APIResponse.ok(data=result)


@router.delete("/language/{word_id}", response_model=APIResponse)
async def delete_language_word(
    word_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    dictionary_service.delete_language_word(word_id, current_user["id"])
    return APIResponse.ok(message="Word deleted.")


# ─── Our Songs ─────────────────────────────────────────────────────────────

@router.post("/songs", response_model=APIResponse, status_code=201)
async def create_song(
    data: OurSongCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = dictionary_service.create_song(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Song added.")


@router.get("/songs", response_model=APIResponse)
async def get_songs(
    category: Optional[str] = None,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = dictionary_service.get_songs(
        current_user["relationship_id"], category
    )
    return APIResponse.ok(data=result)


@router.delete("/songs/{song_id}", response_model=APIResponse)
async def delete_song(
    song_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    dictionary_service.delete_song(song_id, current_user["id"])
    return APIResponse.ok(message="Song deleted.")


# ─── Banned Words ──────────────────────────────────────────────────────────

@router.post("/banned", response_model=APIResponse, status_code=201)
async def create_banned_word(
    data: BannedWordCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = dictionary_service.create_banned_word(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Word banned.")


@router.get("/banned", response_model=APIResponse)
async def get_banned_words(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = dictionary_service.get_banned_words(current_user["relationship_id"])
    return APIResponse.ok(data=result)


@router.delete("/banned/{word_id}", response_model=APIResponse)
async def delete_banned_word(
    word_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    dictionary_service.delete_banned_word(word_id, current_user["relationship_id"])
    return APIResponse.ok(message="Word unbanned.")


# ─── Late Night Thoughts ───────────────────────────────────────────────────

@router.post("/late-night", response_model=APIResponse, status_code=201)
async def create_thought(
    data: LateNightThoughtCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = dictionary_service.create_thought(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Thought saved.")


@router.get("/late-night", response_model=APIResponse)
async def get_thoughts(
    thought_type: Optional[str] = None,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = dictionary_service.get_thoughts(
        current_user["id"], current_user["relationship_id"], thought_type
    )
    return APIResponse.ok(data=result)


@router.post("/late-night/{thought_id}/share", response_model=APIResponse)
async def share_thought(
    thought_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = dictionary_service.share_thought(current_user["id"], thought_id)
    return APIResponse.ok(data=result, message="Thought shared with partner.")


@router.delete("/late-night/{thought_id}", response_model=APIResponse)
async def delete_thought(
    thought_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    dictionary_service.delete_thought(current_user["id"], thought_id)
    return APIResponse.ok(message="Thought deleted.")


# ─── Word Promises ─────────────────────────────────────────────────────────

@router.post("/promises", response_model=APIResponse, status_code=201)
async def create_promise(
    data: WordPromiseCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = dictionary_service.create_promise(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Promise saved.")


@router.get("/promises", response_model=APIResponse)
async def get_promises(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = dictionary_service.get_promises(current_user["relationship_id"])
    return APIResponse.ok(data=result)


@router.delete("/promises/{promise_id}", response_model=APIResponse)
async def delete_promise(
    promise_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    dictionary_service.delete_promise(promise_id, current_user["id"])
    return APIResponse.ok(message="Promise deleted.")


# ─── Our Places ────────────────────────────────────────────────────────────

@router.post("/places", response_model=APIResponse, status_code=201)
async def create_place(
    data: OurPlaceCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = dictionary_service.create_place(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Place added.")


@router.get("/places", response_model=APIResponse)
async def get_places(
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = dictionary_service.get_places(current_user["relationship_id"])
    return APIResponse.ok(data=result)


@router.delete("/places/{place_id}", response_model=APIResponse)
async def delete_place(
    place_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    dictionary_service.delete_place(place_id, current_user["id"])
    return APIResponse.ok(message="Place deleted.")


# ─── Things That Are Ours ──────────────────────────────────────────────────

@router.post("/ours", response_model=APIResponse, status_code=201)
async def create_thing(
    data: ThingThatIsOursCreate,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = dictionary_service.create_thing(
        current_user["id"], current_user["relationship_id"], data
    )
    return APIResponse.ok(data=result, message="Added.")


@router.get("/ours", response_model=APIResponse)
async def get_things(
    category: Optional[str] = None,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    result = dictionary_service.get_things(
        current_user["relationship_id"], category
    )
    return APIResponse.ok(data=result)


@router.delete("/ours/{thing_id}", response_model=APIResponse)
async def delete_thing(
    thing_id: str,
    current_user: dict = Depends(get_current_user_with_relationship),
):
    dictionary_service.delete_thing(thing_id, current_user["relationship_id"])
    return APIResponse.ok(message="Deleted.")
