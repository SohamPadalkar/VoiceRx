export type Role = "doctor" | "patient";

export type Language = "en-IN" | "hi-IN" | "mr-IN";

export interface User {
  user_id: string;
  email: string;
  role: Role;
}

export interface PatientProfile {
  patient_id: string;
  full_name: string;
  phone: string;
  language: Language;
  qr_token: string;
}

export interface DoctorProfile {
  doctor_id: string;
  full_name: string;
  phone: string;
  clinic_name: string;
  registration_number: string;
}

export interface AuthResponse {
  user: User;
  patient: PatientProfile | null;
  doctor: DoctorProfile | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface PatientRegisterRequest {
  email: string;
  password: string;
  full_name: string;
  phone: string;
  language: Language;
}

export interface PatientLookupResponse {
  patient_id: string;
  full_name: string;
  phone: string;
  language: Language;
}