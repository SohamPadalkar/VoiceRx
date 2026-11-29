from app.database import get_connection
from app.schemas.patient import PatientLookupResponse


def lookup_patient(identifier: str):
    identifier = identifier.strip()

    prefix = "voicerx:patient:"

    if identifier.startswith(prefix):
        identifier = identifier[len(prefix):]

    with get_connection() as connection:
        row = connection.execute(
            """
            SELECT
                patients.patient_id,
                patients.full_name,
                patients.phone,
                patients.language
            FROM patients
            JOIN users
                ON patients.user_id = users.user_id
            WHERE (
                patients.qr_token = ?
                OR patients.patient_id = ?
            )
            AND users.is_active = 1
            AND users.role = 'patient'
            """,
            (identifier, identifier),
        ).fetchone()

        if row is None:
            return None

        return PatientLookupResponse(**dict(row))
    
def get_patient_by_id(patient_id: str):
    with get_connection() as connection:
        row = connection.execute(
            """
            SELECT
                patients.patient_id,
                patients.full_name,
                patients.phone,
                patients.language
            FROM patients
            JOIN users
                ON patients.user_id = users.user_id
            WHERE patients.patient_id = ?
            AND users.is_active = 1
            AND users.role = 'patient'
            """,
            (patient_id,),
        ).fetchone()

        if row is None:
            return None

        return PatientLookupResponse(**dict(row))