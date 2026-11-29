from typing import Literal

from pydantic import BaseModel, EmailStr, Field

Role = Literal["doctor", "patient"]
Language = Literal["en-IN", "hi-IN", "mr-IN"]


class PatientRegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=2, max_length=100)
    phone: str = Field(pattern=r"^\+91[6-9]\d{9}$")
    language: Language = "en-IN"


class DoctorRegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    full_name: str = Field(min_length=2, max_length=100)
    phone: str = Field(pattern=r"^\+91[6-9]\d{9}$")
    clinic_name: str = Field(min_length=2, max_length=150)
    registration_number: str = Field(
        min_length=2,
        max_length=50,
    )


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserResponse(BaseModel):
    user_id: str
    email: EmailStr
    role: Role


class PatientProfile(BaseModel):
    patient_id: str
    full_name: str
    phone: str
    language: Language
    qr_token: str


class DoctorProfile(BaseModel):
    doctor_id: str
    full_name: str
    phone: str
    clinic_name: str
    registration_number: str


class AuthResponse(BaseModel):
    user: UserResponse
    patient: PatientProfile | None = None
    doctor: DoctorProfile | None = None