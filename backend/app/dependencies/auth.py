from fastapi import Depends, HTTPException, Request

from app.config import settings
from app.repositories.auth import (
    get_session_user,
    get_auth_profile,
)
from app.schemas.auth import AuthResponse


def get_current_user(request: Request) -> AuthResponse:
    token = request.cookies.get(
        settings.SESSION_COOKIE_NAME
    )

    if not token:
        raise HTTPException(
            status_code=401,
            detail="Authentication required.",
        )

    user_id = get_session_user(token)

    if not user_id:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired session.",
        )

    profile = get_auth_profile(user_id)

    if not profile:
        raise HTTPException(
            status_code=401,
            detail="Account unavailable.",
        )

    return profile


def require_patient(
    current_user: AuthResponse = Depends(get_current_user),
) -> AuthResponse:

    if (
        current_user.user.role != "patient"
        or current_user.patient is None
    ):
        raise HTTPException(
            status_code=403,
            detail="Patient access required.",
        )

    return current_user


def require_doctor(
    current_user: AuthResponse = Depends(get_current_user),
) -> AuthResponse:

    if (
        current_user.user.role != "doctor"
        or current_user.doctor is None
    ):
        raise HTTPException(
            status_code=403,
            detail="Doctor access required.",
        )

    return current_user