from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Response,
)

from app.dependencies.auth import require_doctor
from app.schemas.auth import AuthResponse
from app.schemas.patient import (
    PatientLookupRequest,
    PatientLookupResponse,
)
from app.repositories.patient import lookup_patient

from app.dependencies.auth import require_patient

from app.schemas.prescription import ConfirmedPrescription

from app.repositories.prescription import (
    get_patient_prescriptions,
)


router = APIRouter(
    prefix="/api/patients",
    tags=["Patients"],
)


@router.post(
    "/lookup",
    response_model=PatientLookupResponse,
)
def find_patient(
    request: PatientLookupRequest,
    response: Response,
    current_user: AuthResponse = Depends(require_doctor),
):
    patient = lookup_patient(request.identifier)

    if patient is None:
        raise HTTPException(
            status_code=404,
            detail="Patient not found.",
        )

    response.headers["Cache-Control"] = "no-store"

    return patient

@router.get(
    "/prescriptions",
    response_model=list[ConfirmedPrescription],
)
def list_my_prescriptions(
    response: Response,
    current_user: AuthResponse = Depends(require_patient),
):
    patient = current_user.patient

    if patient is None:
        raise HTTPException(
            status_code=403,
            detail="Patient account required.",
        )

    response.headers["Cache-Control"] = "no-store"

    return get_patient_prescriptions(
        patient.patient_id,
    )