import logging
import asyncio

from fastapi import APIRouter, HTTPException

from app.config import settings
from app.schemas.prescription import (
    ExtractionRequest,
    ExtractionResponse,
)
from app.providers.gemini import extract_prescription
from app.services.validation import validate_prescription


router = APIRouter(
    prefix="/api/prescriptions",
    tags=["Prescriptions"]
)

logger = logging.getLogger(__name__)


@router.post(
    "/extract",
    response_model=ExtractionResponse
)
async def extract(request: ExtractionRequest):

    print("EXTRACTION ENDPOINT HIT", flush=True)

    if not request.transcript.strip():
        raise HTTPException(
            status_code=400,
            detail="Transcript cannot be empty."
        )

    if settings.DEMO_MODE:
        raise HTTPException(
            status_code=503,
            detail="Live extraction is disabled in demo mode."
        )

    if not settings.gemini_available:
        raise HTTPException(
            status_code=503,
            detail="Gemini provider is not configured."
        )

    try:
        print("Calling Gemini API...", flush=True)

        prescription = await extract_prescription(
            request.transcript
        )

        print("Gemini extraction successful.", flush=True)

        issues = validate_prescription(prescription)

        print("Prescription validation complete.", flush=True)

        return ExtractionResponse(
            prescription=prescription,
            issues=issues,
            requires_review=True
        )
        
    except asyncio.TimeoutError:
        logger.warning("Gemini extraction timed out.")

        raise HTTPException(
            status_code=504,
            detail=(
                "The AI provider took too long to respond. "
                "Your transcript is preserved. Please retry."
            )
        )

    except Exception as exc:
        logger.exception("Prescription extraction failed")

        raise HTTPException(
            status_code=502,
            detail="Prescription extraction failed."
        ) from exc