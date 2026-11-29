import logging

from app.config import settings

from app.repositories.auth import (
    create_doctor,
    create_patient,
    get_user_by_email,
)

from app.schemas.auth import (
    DoctorRegisterRequest,
    PatientRegisterRequest,
)


logger = logging.getLogger(__name__)


DEMO_DOCTOR_EMAIL = "doctor@voicerx.demo"
DEMO_PATIENT_EMAIL = "patient@voicerx.demo"

DEMO_PASSWORD = "VoiceRxDemo123"


def seed_demo_accounts() -> None:

    if not settings.DEMO_MODE:
        return

    if not get_user_by_email(DEMO_DOCTOR_EMAIL):

        doctor = DoctorRegisterRequest(
            email=DEMO_DOCTOR_EMAIL,
            password=DEMO_PASSWORD,
            full_name="Dr. Aarav Sharma",
            phone="+919000000001",
            clinic_name="VoiceRx Demo Clinic",
            registration_number="DEMO-001",
        )

        create_doctor(doctor)

        logger.info("Demo doctor account created.")

    if not get_user_by_email(DEMO_PATIENT_EMAIL):

        patient = PatientRegisterRequest(
            email=DEMO_PATIENT_EMAIL,
            password=DEMO_PASSWORD,
            full_name="Sunita Patil",
            phone="+919000000002",
            language="mr-IN",
        )

        create_patient(patient)

        logger.info("Demo patient account created.")

    logger.info("VoiceRx demo accounts are ready.")