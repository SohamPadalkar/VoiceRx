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