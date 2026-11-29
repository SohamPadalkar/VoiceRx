from fastapi import FastAPI

from contextlib import asynccontextmanager

from app.database import initialize_database

from app.config import settings

from app.routes.prescription import router as prescription_router
from app.routes.speech import router as speech_router
from app.routes.streaming import router as streaming_router
from app.routes.auth import router as auth_router
from app.routes.patient import router as patient_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_database()

    print(
        "VoiceRx database initialized.",
        flush=True,
    )

    yield

app = FastAPI(
    title=settings.APP_NAME,
    description="Voice-first prescription scribe",
    version=settings.APP_VERSION,
    lifespan=lifespan,
)

app.include_router(prescription_router)
app.include_router(speech_router)
app.include_router(streaming_router)
app.include_router(auth_router)
app.include_router(patient_router)


@app.get("/api/health")
async def health_check():

    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "demo_mode": settings.DEMO_MODE,
        "providers": {
            "sarvam": settings.sarvam_available,
            "gemini": settings.gemini_available,
            "whatsapp": settings.whatsapp_available
        }
    }