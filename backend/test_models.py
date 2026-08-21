import sys
sys.path.insert(0, ".")
from groq import Groq
from app.core.config import get_settings

settings = get_settings()
client = Groq(api_key=settings.groq_api_key)

models = client.models.list()
for m in models.data:
    print(m.id)
