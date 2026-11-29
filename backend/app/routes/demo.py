from fastapi import APIRouter, Depends, HTTPException

from app.config import settings
from app.dependencies.auth import require_doctor
from app.services.demo_cases import get_demo_cases


router = APIRouter(
    prefix="/api/demo",
    tags=["Demo"],
)


@router.get("/cases")
async def list_demo_cases(
    current_user=Depends(require_doctor),
):
    if not settings.DEMO_MODE:
        raise HTTPException(
            status_code=404,
            detail="Demo mode is disabled.",
        )

    return get_demo_cases()