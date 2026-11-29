import asyncio
import logging
import sqlite3

from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Depends
from fastapi.responses import Response
from starlette.concurrency import run_in_threadpool

from app.config import settings

from app.dependencies.auth import (
    require_doctor,
    get_current_user,
)

from app.schemas.auth import AuthResponse

from app.schemas.prescription import (
    ExtractionRequest,
    ExtractionResponse,
    CorrectionRequest,
    CorrectionResponse,
    Prescription,
    ConfirmationRequest,
    ConfirmedPrescription,
    DoctorSummary,
)

from app.repositories.prescription import (
    save_prescription,
    get_prescription,
)

from app.repositories.patient import get_patient_by_id

from app.providers.gemini import extract_prescription
from app.providers.correction import correct_prescription
from app.providers.sarvam_tts import synthesize_speech

from app.services.validation import validate_prescription
from app.services.pdf import generate_prescription_pdf
from app.services.demo_cases import extract_demo_prescription


router = APIRouter(
    prefix="/api/prescriptions",
    tags=["Prescriptions"],
)

logger = logging.getLogger(__name__)


# ==========================================================
# PRESCRIPTION EXTRACTION
# ==========================================================

@router.post(
    "/extract",
    response_model=ExtractionResponse,
    dependencies=[Depends(require_doctor)],
)
async def extract(request: ExtractionRequest):

    transcript = request.transcript.strip()

    if not transcript:
        raise HTTPException(
            status_code=400,
            detail="Transcript cannot be empty.",
        )

    # Demo mode: deterministic extraction without API keys.

    if settings.DEMO_MODE:

        prescription = extract_demo_prescription(
            transcript
        )

        if prescription is None:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Demo mode supports only the provided "
                    "sample consultations."
                ),
            )

        return ExtractionResponse(
            prescription=prescription,
            issues=validate_prescription(prescription),
            requires_review=True,
        )

    # Live mode: Gemini extraction.

    if not settings.gemini_available:
        raise HTTPException(
            status_code=503,
            detail="Gemini provider is not configured.",
        )

    try:
        logger.info("Calling Gemini extraction provider.")

        prescription = await extract_prescription(
            transcript
        )

        issues = validate_prescription(prescription)

        logger.info("Prescription extraction successful.")

        return ExtractionResponse(
            prescription=prescription,
            issues=issues,
            requires_review=True,
        )

    except asyncio.TimeoutError:
        logger.warning("Gemini extraction timed out.")

        raise HTTPException(
            status_code=504,
            detail=(
                "The AI provider took too long to respond. "
                "Your transcript is preserved. Please retry."
            ),
        )

    except Exception as exc:
        logger.error(
            "Prescription extraction failed: %s",
            type(exc).__name__,
        )

        raise HTTPException(
            status_code=502,
            detail="Prescription extraction failed.",
        ) from exc


# ==========================================================
# AI-ASSISTED CORRECTION
# ==========================================================

@router.post(
    "/correct",
    response_model=CorrectionResponse,
    dependencies=[Depends(require_doctor)],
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
            detail=(
                "AI-assisted correction is disabled in demo "
                "mode. Please use manual editing instead."
            ),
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
        ) from exc


# ==========================================================
# PRESCRIPTION VALIDATION
# ==========================================================

@router.post(
    "/validate",
    response_model=ExtractionResponse,
    dependencies=[Depends(require_doctor)],
)
async def validate_draft(prescription: Prescription):

    issues = validate_prescription(prescription)

    return ExtractionResponse(
        prescription=prescription,
        issues=issues,
        requires_review=True,
    )


# ==========================================================
# PRESCRIPTION CONFIRMATION
# ==========================================================

@router.post(
    "/confirm",
    response_model=ConfirmedPrescription,
)
async def confirm_prescription(
    request: ConfirmationRequest,
    current_user: AuthResponse = Depends(require_doctor),
):

    # 1. Verify doctor identity.

    doctor = current_user.doctor

    if doctor is None:
        raise HTTPException(
            status_code=403,
            detail="Doctor account required.",
        )

    # 2. Verify patient consent.

    if not request.patient.consent:
        raise HTTPException(
            status_code=400,
            detail="Patient consent is required.",
        )

    # 3. Verify doctor approval.

    if not request.doctor_verified:
        raise HTTPException(
            status_code=400,
            detail="Doctor verification is required.",
        )

    # 4. Validate prescription.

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
                "Resolve all required validation issues "
                "before confirmation."
            ),
        )

    prescription = request.prescription

    if (
        not prescription.medicines
        and not any(
            advice.strip()
            for advice in prescription.advice
        )
        and not (prescription.follow_up or "").strip()
    ):
        raise HTTPException(
            status_code=400,
            detail="Cannot confirm an empty prescription.",
        )

    # 5. Verify registered patient identity.

    patient = request.patient
    patient_id = patient.patient_id

    if patient_id is not None:

        registered_patient = await run_in_threadpool(
            get_patient_by_id,
            patient_id,
        )

        if registered_patient is None:
            raise HTTPException(
                status_code=404,
                detail="Registered patient account not found.",
            )

        registered_phone = (
            registered_patient.phone.removeprefix("+91")
        )

        if (
            patient.name.strip()
            != registered_patient.full_name
            or patient.phone.removeprefix("+91")
            != registered_phone
        ):
            raise HTTPException(
                status_code=409,
                detail=(
                    "Patient details do not match the "
                    "selected account. Identify the patient again."
                ),
            )

        # Use authoritative account details.

        patient = patient.model_copy(
            update={
                "patient_id": registered_patient.patient_id,
                "name": registered_patient.full_name,
                "phone": registered_phone,
            }
        )

    # 6. Verify approved narration.

    narration = request.narration_text.strip()

    if not narration:
        raise HTTPException(
            status_code=400,
            detail="Patient narration cannot be empty.",
        )

    # 7. Create confirmed prescription.

    confirmed = ConfirmedPrescription(
        prescription_id=f"VRX-{uuid4().hex.upper()}",
        patient=patient,
        prescription=prescription,
        confirmed_at=datetime.now(timezone.utc).isoformat(),
        patient_id=patient_id,
        doctor_id=doctor.doctor_id,
        status="confirmed",
        narration_text=narration,
        doctor=DoctorSummary(
            doctor_id=doctor.doctor_id,
            full_name=doctor.full_name,
            clinic_name=doctor.clinic_name,
            registration_number=doctor.registration_number,
            phone=doctor.phone,
        ),
    )

    # 8. Persist prescription.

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


# ==========================================================
# PRESCRIPTION PDF DOWNLOAD
# ==========================================================

@router.get("/{prescription_id}/pdf")
async def download_prescription_pdf(
    prescription_id: str,
    current_user: AuthResponse = Depends(get_current_user),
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

    # Verify prescription ownership.

    allowed = False

    if current_user.user.role == "patient":
        allowed = (
            current_user.patient is not None
            and confirmed.patient_id
            == current_user.patient.patient_id
        )

    elif current_user.user.role == "doctor":
        allowed = (
            current_user.doctor is not None
            and confirmed.doctor_id
            == current_user.doctor.doctor_id
        )

    if not allowed:
        raise HTTPException(
            status_code=404,
            detail="Prescription not found.",
        )

    # Validate supported PDF characters.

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

    # Generate and return PDF.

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


# ==========================================================
# PATIENT AUDIO INSTRUCTIONS
# ==========================================================

@router.post("/{prescription_id}/audio")
async def get_prescription_audio(
    prescription_id: str,
    current_user: AuthResponse = Depends(get_current_user),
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

    # Verify prescription ownership.

    allowed = False

    if current_user.user.role == "patient":
        allowed = (
            current_user.patient is not None
            and confirmed.patient_id
            == current_user.patient.patient_id
        )

    elif current_user.user.role == "doctor":
        allowed = (
            current_user.doctor is not None
            and confirmed.doctor_id
            == current_user.doctor.doctor_id
        )

    if not allowed:
        raise HTTPException(
            status_code=404,
            detail="Prescription not found.",
        )

    # Verify that approved narration exists.

    if not confirmed.narration_text:
        raise HTTPException(
            status_code=409,
            detail=(
                "Audio instructions are unavailable "
                "for this prescription."
            ),
        )

    # Demo audio fallback will be added in M8.3.

    if settings.DEMO_MODE:
        raise HTTPException(
            status_code=503,
            detail=(
                "Live audio generation is disabled "
                "in demo mode."
            ),
        )

    if not settings.sarvam_available:
        raise HTTPException(
            status_code=503,
            detail="Audio service is currently unavailable.",
        )

    # Generate audio from doctor-approved narration.

    try:
        audio_bytes = await synthesize_speech(
            confirmed.narration_text,
            confirmed.patient.language,
        )

        return Response(
            content=audio_bytes,
            media_type="audio/mpeg",
            headers={
                "Cache-Control": "no-store",
                "Content-Disposition": (
                    'inline; filename="instructions.mp3"'
                ),
            },
        )

    except Exception as exc:
        logger.error(
            "Prescription audio generation failed: %s",
            type(exc).__name__,
        )

        raise HTTPException(
            status_code=502,
            detail="Unable to generate audio instructions.",
        ) from exc