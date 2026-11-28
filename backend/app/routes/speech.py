import logging

import httpx

from fastapi import APIRouter, HTTPException, UploadFile, File

from app.config import settings
from app.providers.sarvam import transcribe_audio


router = APIRouter(
    prefix="/api/speech",
    tags=["Speech"]
)

logger = logging.getLogger(__name__)

MAX_AUDIO_SIZE = 10 * 1024 * 1024


@router.post("/transcribe")
async def transcribe(
    audio: UploadFile = File(...)
):

    if settings.DEMO_MODE:
        raise HTTPException(
            status_code=503,
            detail="Live transcription is disabled in demo mode."
        )

    if not settings.sarvam_available:
        raise HTTPException(
            status_code=503,
            detail="Sarvam provider is not configured."
        )

    try:
        audio_bytes = await audio.read(MAX_AUDIO_SIZE + 1)

        if not audio_bytes:
            raise HTTPException(
                status_code=400,
                detail="Audio file is empty."
            )

        if len(audio_bytes) > MAX_AUDIO_SIZE:
            raise HTTPException(
                status_code=413,
                detail="Audio file exceeds 10 MB."
            )

        print("Calling Sarvam speech recognition...", flush=True)

        result = await transcribe_audio(
            audio=audio_bytes,
            filename=audio.filename or "recording.wav",
            content_type=audio.content_type or "application/octet-stream"
        )

        print("Transcription successful.", flush=True)

        return result

    except HTTPException:
        raise

    except httpx.HTTPStatusError as exc:

        logger.error(
            "Sarvam returned HTTP %s",
            exc.response.status_code
        )

        raise HTTPException(
            status_code=502,
            detail="Speech recognition provider error."
        ) from exc

    except Exception as exc:

        logger.error(
            "Transcription failed: %s",
            type(exc).__name__
        )

        raise HTTPException(
            status_code=502,
            detail="Speech transcription failed."
        ) from exc

    finally:
        await audio.close()