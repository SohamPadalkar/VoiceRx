from app.database import get_connection

from app.schemas.prescription import (
    Patient,
    Prescription,
    ConfirmedPrescription,
)


def save_prescription(
    confirmed: ConfirmedPrescription,
) -> ConfirmedPrescription:

    with get_connection() as connection:
        connection.execute(
            """
            INSERT INTO prescriptions (
                prescription_id,
                patient_json,
                prescription_json,
                confirmed_at,
                status
            )
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                confirmed.prescription_id,
                confirmed.patient.model_dump_json(),
                confirmed.prescription.model_dump_json(),
                confirmed.confirmed_at,
                confirmed.status,
            ),
        )

    return confirmed


def get_prescription(
    prescription_id: str,
) -> ConfirmedPrescription | None:

    with get_connection() as connection:
        row = connection.execute(
            """
            SELECT *
            FROM prescriptions
            WHERE prescription_id = ?
            """,
            (prescription_id,),
        ).fetchone()

    if row is None:
        return None

    return ConfirmedPrescription(
        prescription_id=row["prescription_id"],
        patient=Patient.model_validate_json(
            row["patient_json"]
        ),
        prescription=Prescription.model_validate_json(
            row["prescription_json"]
        ),
        confirmed_at=row["confirmed_at"],
        status=row["status"],
    )