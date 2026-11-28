from app.schemas.prescription import (
    Prescription,
    ValidationIssue,
)


def validate_prescription(
    prescription: Prescription
) -> list[ValidationIssue]:

    issues = []

    required_fields = {
        "name": "Medicine name is missing.",
        "strength": "Medicine strength needs clarification.",
        "dose": "Dose is missing.",
        "dose_unit": "Dose unit is missing.",
        "route": "Administration route is missing.",
        "frequency": "Frequency is missing.",
    }

    for medicine in prescription.medicines:

        for field, message in required_fields.items():

            value = getattr(medicine, field)

            if value is None or not str(value).strip():

                issues.append(
                    ValidationIssue(
                        medicine_id=medicine.id,
                        field=field,
                        message=message,
                        severity="blocking"
                    )
                )

        if medicine.days is None:

            issues.append(
                ValidationIssue(
                    medicine_id=medicine.id,
                    field="days",
                    message=(
                        "Clarify treatment duration "
                        "or ongoing treatment instructions."
                    ),
                    severity="warning"
                )
            )

    return issues