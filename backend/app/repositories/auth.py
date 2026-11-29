from datetime import datetime, timedelta, timezone
from uuid import uuid4

from app.config import settings
from app.database import get_connection
from app.schemas.auth import (
    PatientRegisterRequest,
    DoctorRegisterRequest,
    AuthResponse,
    UserResponse,
    PatientProfile,
    DoctorProfile,
)
from app.services.security import (
    hash_password,
    generate_patient_qr_token,
    generate_session_token,
    hash_session_token,
)


def create_patient(request: PatientRegisterRequest):
    user_id = str(uuid4())
    patient_id = f"VRX-P-{uuid4().hex.upper()}"
    created_at = datetime.now(timezone.utc).isoformat()

    password_hash = hash_password(request.password)
    qr_token = generate_patient_qr_token()

    with get_connection() as connection:
        connection.execute(
            """
            INSERT INTO users (
                user_id, email, password_hash,
                role, created_at
            )
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                user_id,
                str(request.email).lower(),
                password_hash,
                "patient",
                created_at,
            ),
        )

        connection.execute(
            """
            INSERT INTO patients (
                patient_id, user_id, full_name,
                phone, language, qr_token, created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                patient_id,
                user_id,
                request.full_name.strip(),
                request.phone,
                request.language,
                qr_token,
                created_at,
            ),
        )

    return user_id


def get_user_by_email(email: str):
    with get_connection() as connection:
        row = connection.execute(
            """
            SELECT * FROM users
            WHERE email = ?
            """,
            (email.lower(),),
        ).fetchone()

        return dict(row) if row else None


def get_auth_profile(user_id: str):
    with get_connection() as connection:
        user = connection.execute(
            """
            SELECT user_id, email, role
            FROM users
            WHERE user_id = ? AND is_active = 1
            """,
            (user_id,),
        ).fetchone()

        if user is None:
            return None

        patient = None
        doctor = None

        if user["role"] == "patient":
            row = connection.execute(
                """
                SELECT patient_id, full_name,
                       phone, language, qr_token
                FROM patients
                WHERE user_id = ?
                """,
                (user_id,),
            ).fetchone()

            if row:
                patient = PatientProfile(**dict(row))

        elif user["role"] == "doctor":
            row = connection.execute(
                """
                SELECT doctor_id, full_name,
                       phone, clinic_name,
                       registration_number
                FROM doctors
                WHERE user_id = ?
                """,
                (user_id,),
            ).fetchone()

            if row:
                doctor = DoctorProfile(**dict(row))

        return AuthResponse(
            user=UserResponse(**dict(user)),
            patient=patient,
            doctor=doctor,
        )


def create_session(user_id: str):
    token = generate_session_token()
    token_hash = hash_session_token(token)

    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(
        days=settings.SESSION_DURATION_DAYS
    )

    with get_connection() as connection:
        connection.execute(
            """
            DELETE FROM sessions
            WHERE expires_at <= ?
            """,
            (now.isoformat(),),
        )

        connection.execute(
            """
            INSERT INTO sessions (
                token_hash, user_id,
                created_at, expires_at
            )
            VALUES (?, ?, ?, ?)
            """,
            (
                token_hash,
                user_id,
                now.isoformat(),
                expires_at.isoformat(),
            ),
        )

    return token


def get_session_user(token: str):
    token_hash = hash_session_token(token)
    now = datetime.now(timezone.utc).isoformat()

    with get_connection() as connection:
        row = connection.execute(
            """
            SELECT users.user_id
            FROM sessions
            JOIN users
                ON sessions.user_id = users.user_id
            WHERE sessions.token_hash = ?
                AND sessions.expires_at > ?
                AND users.is_active = 1
            """,
            (token_hash, now),
        ).fetchone()

        return row["user_id"] if row else None


def delete_session(token: str):
    with get_connection() as connection:
        connection.execute(
            """
            DELETE FROM sessions
            WHERE token_hash = ?
            """,
            (hash_session_token(token),),
        )
        
def create_doctor(request: DoctorRegisterRequest):
    user_id = str(uuid4())
    doctor_id = f"VRX-D-{uuid4().hex.upper()}"
    created_at = datetime.now(timezone.utc).isoformat()

    password_hash = hash_password(request.password)

    with get_connection() as connection:
        connection.execute(
            """
            INSERT INTO users (
                user_id, email, password_hash,
                role, created_at
            )
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                user_id,
                str(request.email).lower(),
                password_hash,
                "doctor",
                created_at,
            ),
        )

        connection.execute(
            """
            INSERT INTO doctors (
                doctor_id, user_id, full_name,
                phone, clinic_name,
                registration_number, created_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                doctor_id,
                user_id,
                request.full_name.strip(),
                request.phone,
                request.clinic_name.strip(),
                request.registration_number.strip(),
                created_at,
            ),
        )

    return user_id