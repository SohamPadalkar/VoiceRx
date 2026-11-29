export type Language = "hi-IN" | "mr-IN" | "en-IN";

export type Screen =
  | "start"
  | "recording"
  | "review"
  | "done";

export interface Patient {
  patient_id?: string;
  name: string;
  phone: string;
  language: Language;
  consent: boolean;
}

export interface Medicine {
  id: string;
  name: string | null;
  strength: string | null;
  dose: string | null;
  dose_unit: string | null;
  route: string | null;
  frequency: string | null;
  timings: string[];
  food_timing: string | null;
  days: number | null;
  instructions: string | null;
}

export interface Prescription {
  medicines: Medicine[];
  advice: string[];
  follow_up: string | null;
}

export interface ValidationIssue {
  medicine_id: string | null;
  field: string;
  message: string;
  severity: "warning" | "blocking";
}

export interface ExtractionResponse {
  prescription: Prescription;
  issues: ValidationIssue[];
  requires_review: boolean;
}

export interface TranscriptionResponse {
  transcript: string;
  language_code: string | null;
  request_id: string | null;
}

export interface CorrectionResponse extends ExtractionResponse {
  applied: boolean;
  summary: string;
  clarification: string | null;
}

export interface ConfirmedPrescription {
  prescription_id: string;
  patient: Patient;
  prescription: Prescription;
  confirmed_at: string;
  patient_id: string | null;
  doctor_id: string | null;
  status: "confirmed";
  narration_text: string | null;
  doctor: DoctorSummary | null;
}

export interface DoctorSummary {
  doctor_id: string;
  full_name: string;
  clinic_name: string;
  registration_number: string;
  phone: string;
}