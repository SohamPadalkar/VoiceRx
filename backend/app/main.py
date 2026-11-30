
from contextlib import asynccontextmanager
from pathlib import Path
import os

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from app.routes.demo import router as demo_router
from app.services.demo import seed_demo_accounts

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

    if settings.DEMO_MODE:

        seed_demo_accounts()

        print(
            "VoiceRx is running in DEMO MODE.",
            flush=True,
        )

    else:

        print(
            "VoiceRx is running in LIVE MODE.",
            flush=True,
        )

    yield


app = FastAPI(
    title=settings.APP_NAME,
    description="Voice-first prescription scribe",
    version=settings.APP_VERSION,
    lifespan=lifespan,
)


ALLOWED_ORIGINS = set(settings.allowed_origins)

# Allow the public Render deployment origin
render_url = os.getenv("RENDER_EXTERNAL_URL")

if render_url:
    ALLOWED_ORIGINS.add(render_url.rstrip("/"))


@app.middleware("http")
async def protect_cross_origin_requests(
    request: Request,
    call_next,
):
    if request.method in {
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
    }:
        origin = request.headers.get("origin")

        if origin and origin not in ALLOWED_ORIGINS:
            return JSONResponse(
                status_code=403,
                content={
                    "detail": "Origin not allowed."
                },
            )

    response = await call_next(request)

    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"

    return response


app.include_router(prescription_router)
app.include_router(speech_router)
app.include_router(streaming_router)
app.include_router(auth_router)
app.include_router(patient_router)
app.include_router(demo_router)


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
            "whatsapp": settings.whatsapp_available,
        },
    }


# Serve the compiled React frontend in production.
# Keep this AFTER all API routes.
STATIC_DIR = Path(__file__).resolve().parents[1] / "static"

if STATIC_DIR.is_dir():

    app.mount(
        "/",
        StaticFiles(
            directory=str(STATIC_DIR),
            html=True,
        ),
        name="frontend",
    )

    print(
        "VoiceRx production frontend mounted.",
        flush=True,
    )
