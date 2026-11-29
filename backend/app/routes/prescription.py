import logging
import asyncio

from fastapi import APIRouter, HTTPException

from app.config import settings
from app.schemas.prescription import (
    ExtractionRequest,
    ExtractionResponse,
)
from app.schemas.prescription import (
    CorrectionRequest,
    CorrectionResponse,
    Prescription,
    ExtractionResponse,
)

from app.providers.gemini import extract_prescription
from app.services.validation import validate_prescription
from app.providers.correction import correct_prescription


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
        
@router.post(
    "/correct",
    response_model=CorrectionResponse,
)
async def correct(request: CorrectionRequest):

    if not request.command.strip():
        raise HTTPException(
            status_code=400,
            detail="Correction command cannot be empty.",
        )

    if settings.DEMO_MODE:
        raise HTTPException(
            status_code=503,
            detail="Live correction is disabled in demo mode.",
        )

    if not settings.gemini_available:
        raise HTTPException(
            status_code=503,
            detail="AI provider is unavailable.",
        )

    try:

        result = await correct_prescription(
            prescription=request.prescription,
            command=request.command.strip(),
        )

        issues = validate_prescription(
            result.prescription
        )

        return CorrectionResponse(
            prescription=result.prescription,
            issues=issues,
            applied=result.applied,
            summary=result.summary,
            clarification=result.clarification,
            requires_review=True,
        )

    except asyncio.TimeoutError:

        raise HTTPException(
            status_code=504,
            detail=(
                "Correction timed out. "
                "Your original prescription is unchanged."
            ),
        )

    except Exception as exc:

        logger.error(
            "Correction failed: %s",
            type(exc).__name__,
        )

        raise HTTPException(
            status_code=502,
            detail=(
                "Unable to process correction. "
                "Please try again."
            ),
        )
        
@router.post(
    "/validate",
    response_model=ExtractionResponse,
)
async def validate_draft(prescription: Prescription):

    issues = validate_prescription(prescription)

    return ExtractionResponse(
        prescription=prescription,
        issues=issues,
        requires_review=True,
    )