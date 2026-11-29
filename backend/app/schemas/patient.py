from typing import Literal

from pydantic import BaseModel, Field


class PatientLookupRequest(BaseModel):
    identifier: str = Field(
        min_length=1,
        max_length=256,
    )


class PatientLookupResponse(BaseModel):
    patient_id: str
    full_name: str
    phone: str
    language: Literal["en-IN", "hi-IN", "mr-IN"]