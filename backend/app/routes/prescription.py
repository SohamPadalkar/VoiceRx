import logging
import asyncio
import sqlite3

from fastapi.responses import Response

from fastapi import APIRouter, HTTPException

from starlette.concurrency import run_in_threadpool

from datetime import datetime, timezone
from uuid import uuid4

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
    ConfirmationRequest,
    ConfirmedPrescription,
)

from app.repositories.prescription import (
    save_prescription,
    get_prescription,
)

from app.providers.gemini import extract_prescription
from app.services.validation import validate_prescription
from app.providers.correction import correct_prescription

from app.services.pdf import generate_prescription_pdf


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
    
@router.post(
    "/confirm",
    response_model=ConfirmedPrescription,
)
async def confirm_prescription(
    request: ConfirmationRequest,
):
    if not request.patient.consent:
        raise HTTPException(
            status_code=400,
            detail="Patient consent is required.",
        )

    if not request.doctor_verified:
        raise HTTPException(
            status_code=400,
            detail="Doctor verification is required.",
        )

    issues = validate_prescription(
        request.prescription
    )

    blocking_issues = [
        issue
        for issue in issues
        if issue.severity == "blocking"
    ]

    if blocking_issues:
        raise HTTPException(
            status_code=422,
            detail=(
                "Resolve all required validation "
                "issues before confirmation."
            ),
        )

    prescription = request.prescription

    if (
        not prescription.medicines
        and not any(
            advice.strip()
            for advice in prescription.advice
        )
        and not (
            prescription.follow_up or ""
        ).strip()
    ):
        raise HTTPException(
            status_code=400,
            detail="Cannot confirm an empty prescription.",
        )

    confirmed = ConfirmedPrescription(
        prescription_id=f"VRX-{uuid4().hex.upper()}",
        patient=request.patient,
        prescription=prescription,
        confirmed_at=datetime.now(
            timezone.utc
        ).isoformat(),
        status="confirmed",
    )

    try:
        return await run_in_threadpool(
            save_prescription,
            confirmed,
        )

    except sqlite3.Error as exc:
        logger.error(
            "Prescription storage failed: %s",
            type(exc).__name__,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to save prescription. Please retry.",
        ) from exc
        
@router.get(
    "/{prescription_id}/pdf",
    response_class=Response,
    responses={
        200: {
            "content": {
                "application/pdf": {
                    "schema": {
                        "type": "string",
                        "format": "binary",
                    }
                }
            }
        }
    },
)
async def download_prescription_pdf(
    prescription_id: str,
):

    confirmed = await run_in_threadpool(
        get_prescription,
        prescription_id,
    )

    if confirmed is None:
        raise HTTPException(
            status_code=404,
            detail="Prescription not found.",
        )

    # Temporary prototype restriction:
    # Helvetica cannot reliably render Devanagari.
    content = confirmed.model_dump_json()

    unsupported = {
        char
        for char in content
        if not (
            ord(char) < 128
            or 0x0900 <= ord(char) <= 0x097F
            or ord(char) in (
                0x200C,
                0x200D,
                0x2013,
                0x2014,
                0x2018,
                0x2019,
                0x201C,
                0x201D,
            )
        )
    }

    if unsupported:
        raise HTTPException(
            status_code=422,
            detail=(
                "The prescription contains characters "
                "outside the supported PDF languages."
            ),
        )

    try:
        pdf_bytes = await run_in_threadpool(
            generate_prescription_pdf,
            confirmed,
        )

        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": (
                    f'attachment; filename="'
                    f'{confirmed.prescription_id}.pdf"'
                ),
                "Cache-Control": "no-store",
            },
        )

    except Exception as exc:
        logger.error(
            "PDF generation failed: %s",
            type(exc).__name__,
        )

        raise HTTPException(
            status_code=500,
            detail="Unable to generate prescription PDF.",
        ) from exc