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
                status,
                patient_id,
                doctor_id,
                narration_text
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                confirmed.prescription_id,
                confirmed.patient.model_dump_json(),
                confirmed.prescription.model_dump_json(),
                confirmed.confirmed_at,
                confirmed.status,
                confirmed.patient_id,
                confirmed.doctor_id,
                confirmed.narration_text,
            ),
        )

    return confirmed


def row_to_prescription(row) -> ConfirmedPrescription:
    return ConfirmedPrescription(
        prescription_id=row["prescription_id"],
        patient=Patient.model_validate_json(
            row["patient_json"]
        ),
        prescription=Prescription.model_validate_json(
            row["prescription_json"]
        ),
        confirmed_at=row["confirmed_at"],
        patient_id=row["patient_id"],
        doctor_id=row["doctor_id"],
        narration_text=row["narration_text"],
        status=row["status"],
    )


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

        return row_to_prescription(row) if row else None


def get_patient_prescriptions(
    patient_id: str,
) -> list[ConfirmedPrescription]:

    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT *
            FROM prescriptions
            WHERE patient_id = ?
              AND status = 'confirmed'
            ORDER BY confirmed_at DESC
            """,
            (patient_id,),
        ).fetchall()

        return [
            row_to_prescription(row)
            for row in rows
        ]