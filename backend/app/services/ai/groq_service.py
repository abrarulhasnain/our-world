from fastapi import HTTPException
from groq import Groq
from app.core.config import get_settings

settings = get_settings()

# Initialize Groq client
client = Groq(api_key=settings.groq_api_key)

# gpt-oss models spend some tokens on thinking, so we give extra room
REASONING_HEADROOM = 500


def chat(messages: list[dict], temperature: float = 0.7, max_tokens: int = 1024) -> str:
    """
    Core function to call Groq API.
    messages = [{"role": "system/user/assistant", "content": "..."}]
    Returns the assistant response as a string.
    """
    model = settings.groq_model

    extra = {}
    if "gpt-oss" in model:
        extra["extra_body"] = {"reasoning_effort": "low"}

    try:
        response = client.chat.completions.create(
            model=model,
            messages=messages,
            temperature=temperature,
            max_tokens=max_tokens + REASONING_HEADROOM,
            **extra,
        )
    except Exception as e:
        print("Groq error:", e)
        raise HTTPException(
            status_code=503,
            detail="AI is unavailable right now. Please try again in a moment.",
        )

    text = (response.choices[0].message.content or "").strip()
    if not text:
        raise HTTPException(
            status_code=502,
            detail="AI sent an empty reply. Please try again.",
        )
    return text


def get_token_count(response) -> int:
    """Extract token usage from Groq response."""
    try:
        return response.usage.total_tokens
    except Exception:
        return 0