import sqlite3

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request,
    Response,
)

from app.config import settings
from app.schemas.auth import (
    PatientRegisterRequest,
    LoginRequest,
    AuthResponse,
)
from app.repositories.auth import (
    create_patient,
    get_user_by_email,
    get_auth_profile,
    create_session,
    delete_session,
)
from app.services.security import (
    verify_password,
    hash_password,
)
from app.dependencies.auth import get_current_user


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"],
)

DUMMY_PASSWORD_HASH = hash_password(
    "unused-dummy-password"
)


def set_session_cookie(
    response: Response,
    token: str,
):
    response.set_cookie(
        key=settings.SESSION_COOKIE_NAME,
        value=token,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite="lax",
        max_age=(
            settings.SESSION_DURATION_DAYS
            * 24 * 60 * 60
        ),
        path="/",
    )

    response.headers["Cache-Control"] = "no-store"


@router.post(
    "/register/patient",
    response_model=AuthResponse,
    status_code=201,
)
def register_patient(
    request: PatientRegisterRequest,
    response: Response,
):
    if len(request.full_name.strip()) < 2:
        raise HTTPException(
            status_code=422,
            detail="Enter a valid full name.",
        )

    try:
        user_id = create_patient(request)

    except sqlite3.IntegrityError as exc:
        raise HTTPException(
            status_code=409,
            detail="Unable to register with these details.",
        ) from exc

    token = create_session(user_id)
    set_session_cookie(response, token)

    return get_auth_profile(user_id)


@router.post(
    "/login",
    response_model=AuthResponse,
)
def login(
    request: LoginRequest,
    response: Response,
    http_request: Request,
):
    user = get_user_by_email(
        str(request.email)
    )

    stored_hash = (
        user["password_hash"]
        if user
        else DUMMY_PASSWORD_HASH
    )

    valid_password = verify_password(
        request.password,
        stored_hash,
    )

    if (
        not user
        or not valid_password
        or not user["is_active"]
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password.",
        )

    old_token = http_request.cookies.get(
        settings.SESSION_COOKIE_NAME
    )

    if old_token:
        delete_session(old_token)

    token = create_session(user["user_id"])
    set_session_cookie(response, token)

    return get_auth_profile(user["user_id"])


@router.get(
    "/me",
    response_model=AuthResponse,
)
def get_me(
    response: Response,
    current_user: AuthResponse = Depends(get_current_user),
):
    response.headers["Cache-Control"] = "no-store"
    return current_user


@router.post("/logout")
def logout(
    request: Request,
    response: Response,
):
    token = request.cookies.get(
        settings.SESSION_COOKIE_NAME
    )

    if token:
        delete_session(token)

    response.delete_cookie(
        key=settings.SESSION_COOKIE_NAME,
        path="/",
        secure=settings.COOKIE_SECURE,
        httponly=True,
        samesite="lax",
    )

    response.headers["Cache-Control"] = "no-store"

    return {"message": "Logged out successfully."}