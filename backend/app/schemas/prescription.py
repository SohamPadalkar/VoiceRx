from typing import Literal
from uuid import uuid4

from pydantic import BaseModel, Field, field_validator


Language = Literal["hi-IN", "mr-IN", "en-IN"]


class Patient(BaseModel):
    patient_id: str | None = None
    name: str = Field(min_length=1, max_length=100)
    phone: str
    language: Language
    consent: bool = False


class Medicine(BaseModel):
    id: str = Field(
        default_factory=lambda: str(uuid4())
    )

    name: str | None = None
    strength: str | None = None

    dose: str | None = None
    dose_unit: str | None = None
    route: str | None = None

    frequency: str | None = None
    timings: list[str] = Field(default_factory=list)

    food_timing: str | None = None
    days: int | None = None

    instructions: str | None = None

    @field_validator("days")
    @classmethod
    def validate_days(cls, value):
        if value is not None and value < 1:
            raise ValueError("Duration must be positive.")
        return value


class Prescription(BaseModel):
    medicines: list[Medicine] = Field(
        default_factory=list
    )

    advice: list[str] = Field(
        default_factory=list
    )

    follow_up: str | None = None


class ValidationIssue(BaseModel):
    medicine_id: str | None = None
    field: str
    message: str
    severity: Literal["warning", "blocking"]


class ExtractionRequest(BaseModel):
    transcript: str = Field(min_length=1)


class ExtractionResponse(BaseModel):
    prescription: Prescription
    issues: list[ValidationIssue] = Field(
        default_factory=list
    )
    requires_review: bool = True


class CorrectionRequest(BaseModel):
    prescription: Prescription
    command: str = Field(min_length=1)
    
class CorrectionResult(BaseModel):
    prescription: Prescription
    applied: bool
    summary: str
    clarification: str | None = None


class CorrectionResponse(BaseModel):
    prescription: Prescription
    issues: list[ValidationIssue] = Field(
        default_factory=list
    )
    applied: bool
    summary: str
    clarification: str | None = None
    requires_review: bool = True
    
class ConfirmationRequest(BaseModel):
    patient: Patient
    prescription: Prescription
    doctor_verified: bool = False
    narration_text: str = Field(
        min_length=1,
        max_length=2500,
    )

class DoctorSummary(BaseModel):
    doctor_id: str
    full_name: str
    clinic_name: str
    registration_number: str
    phone: str
    
class DoctorSummary(BaseModel):
    doctor_id: str
    full_name: str
    clinic_name: str
    registration_number: str
    phone: str

class ConfirmedPrescription(BaseModel):
    prescription_id: str
    patient: Patient
    prescription: Prescription
    confirmed_at: str
    patient_id: str | None = None
    doctor_id: str | None = None
    narration_text: str | None = None
    doctor: DoctorSummary | None = None
    status: Literal["confirmed"] = "confirmed"