from fastapi import FastAPI
from pydantic import BaseModel
import anthropic
import os

app = FastAPI()
client = anthropic.Anthropic(api_key=os.environ.get("ANTHROPIC_API_KEY"))

class Message(BaseModel):
    user_id: str
    message: str

@app.get("/health")
def health():
    return {"status": "ok", "service": "Osons AI Agent"}

@app.post("/onboarding")
def onboarding(msg: Message):
    response = client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=1000,
        system="Tu es l'agent d'onboarding de la Méthode Kalabane. Tu aides les e-commerçants à démarrer avec les agents IA. Sois concis et actionnable.",
        messages=[{"role": "user", "content": msg.message}]
    )
    return {"user_id": msg.user_id, "response": response.content[0].text}
