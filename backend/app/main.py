from fastapi import FastAPI

app = FastAPI(
    title="VoiceRx API",
    description="Voice-first prescription scribe",
    version="0.1.0"
)

@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "VoiceRx",
        "version": "0.1.0"
    }