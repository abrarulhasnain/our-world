from groq import Groq
from app.core.config import get_settings

settings = get_settings()

# Initialize Groq client
client = Groq(api_key=settings.groq_api_key)


def chat(messages: list[dict], temperature: float = 0.7, max_tokens: int = 1024) -> str:
    """
    Core function to call Groq API.
    messages = [{"role": "system/user/assistant", "content": "..."}]
    Returns the assistant response as a string.
    """
    response = client.chat.completions.create(
        model=settings.groq_model,
        messages=messages,
        temperature=temperature,
        max_tokens=max_tokens,
    )
    return response.choices[0].message.content


def get_token_count(response) -> int:
    """Extract token usage from Groq response."""
    try:
        return response.usage.total_tokens
    except Exception:
        return 0
