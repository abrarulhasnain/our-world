import sys
sys.path.insert(0, ".")
from app.services.ai.groq_service import chat

response = chat([
    {"role": "user", "content": "Say hello in one sentence as a romantic AI companion."}
])
print("Groq response:", response)
