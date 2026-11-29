import logging

import httpx

from fastapi import APIRouter, HTTPException, UploadFile, File
from fastapi.responses import Response

from app.config import settings
from app.providers.sarvam import transcribe_audio

from app.schemas.speech import SynthesisRequest
from app.providers.sarvam_tts import synthesize_speech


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
        
        
@router.post(
    "/synthesize",
    response_class=Response,
    responses={
        200: {
            "description": "Generated MP3 audio",
            "content": {
                "audio/mpeg": {
                    "schema": {
                        "type": "string",
                        "format": "binary",
                    }
                }
            },
        }
    },
)
async def synthesize(request: SynthesisRequest):

    if settings.DEMO_MODE:
        raise HTTPException(
            status_code=503,
            detail="Live speech synthesis is disabled in demo mode.",
        )

    if not settings.sarvam_available:
        raise HTTPException(
            status_code=503,
            detail="Sarvam provider is not configured.",
        )

    if not request.text.strip():
        raise HTTPException(
            status_code=400,
            detail="Speech text cannot be empty.",
        )

    try:

        print(
            "Generating speech using Sarvam...",
            flush=True,
        )

        audio = await synthesize_speech(
            text=request.text.strip(),
            language=request.language,
        )

        print(
            "Speech synthesis completed.",
            flush=True,
        )

        return Response(
            content=audio,
            media_type="audio/mpeg",
            headers={
                "Content-Disposition":
                    'inline; filename="readback.mp3"',
                "Cache-Control": "no-store",
            },
        )

    except httpx.TimeoutException as exc:

        raise HTTPException(
            status_code=504,
            detail="Speech synthesis timed out.",
        ) from exc

    except httpx.HTTPStatusError as exc:

        logger.error(
            "Sarvam TTS returned HTTP %s",
            exc.response.status_code,
        )

        raise HTTPException(
            status_code=502,
            detail="Speech synthesis provider error.",
        ) from exc

    except Exception as exc:

        logger.error(
            "Speech synthesis failed: %s",
            type(exc).__name__,
        )

        raise HTTPException(
            status_code=502,
            detail="Unable to generate speech.",
        ) from exc