import axios from "axios";

import type {
  ExtractionResponse,
  Prescription,
  TranscriptionResponse,
  CorrectionResponse,
  ConfirmedPrescription,
  Patient,
} from "../types";

const api = axios.create({
  baseURL: "/api",
  timeout: 40000,
  withCredentials: true,
});

// Extract prescription from consultation transcript

export async function extractPrescription(
  transcript: string
): Promise<ExtractionResponse> {
  if (!transcript.trim()) {
    throw new Error(
      "The consultation transcript is empty."
    );
  }

  const response = await api.post<ExtractionResponse>(
    "/prescriptions/extract",
    {
      transcript: transcript.trim(),
    }
  );

  return response.data;
}

// Correct existing prescription

export async function correctPrescription(
  prescription: Prescription,
  command: string
): Promise<CorrectionResponse> {
  if (!command.trim()) {
    throw new Error(
      "The correction command is empty."
    );
  }

  const response = await api.post<CorrectionResponse>(
    "/prescriptions/correct",
    {
      prescription,
      command: command.trim(),
    }
  );

  return response.data;
}

// Transcribe recorded audio

export async function transcribeAudio(
  audio: Blob
): Promise<TranscriptionResponse> {
  if (!audio.size) {
    throw new Error("The recorded audio is empty.");
  }

  const formData = new FormData();

  const extension = audio.type.includes("mp4")
    ? "mp4"
    : audio.type.includes("wav")
      ? "wav"
      : audio.type.includes("ogg")
        ? "ogg"
        : "webm";

  formData.append(
    "audio",
    audio,
    `correction.${extension}`
  );

  const response = await api.post<TranscriptionResponse>(
    "/speech/transcribe",
    formData
  );

  return response.data;
}

// Handle API errors

export function getApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.code === "ECONNABORTED") {
      return "The AI provider took too long. Please try again.";
    }

    const detail = error.response?.data?.detail;

    if (typeof detail === "string") {
      return detail;
    }

    // FastAPI validation errors

    if (Array.isArray(detail)) {
      return detail
        .map((issue) => {
          const field = Array.isArray(issue.loc)
            ? issue.loc.join(" → ")
            : "Request";

          return `${field}: ${issue.msg}`;
        })
        .join("; ");
    }

    if (!error.response) {
      return "Unable to connect to the VoiceRx server.";
    }
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export async function validatePrescription(
  prescription: Prescription
): Promise<ExtractionResponse> {
  const response = await api.post<ExtractionResponse>(
    "/prescriptions/validate",
    prescription
  );

  return response.data;
}

export async function synthesizeSpeech(
  text: string,
  language: "hi-IN" | "mr-IN" | "en-IN",
  signal?: AbortSignal
): Promise<Blob> {
  const response = await api.post<Blob>(
    "/speech/synthesize",
    {
      text,
      language,
    },
    {
      responseType: "blob",
      timeout: 45000,
      signal,
    }
  );

  return response.data;
}

export async function confirmPrescription(
  patient: Patient,
  prescription: Prescription,
  doctorVerified: boolean,
  narrationText: string,
): Promise<ConfirmedPrescription> {
  const response = await api.post<ConfirmedPrescription>(
    "/prescriptions/confirm",
    {
      patient,
      prescription,
      doctor_verified: doctorVerified,
      narration_text: narrationText,
    },
  );

  return response.data;
}

export async function downloadPrescriptionPdf(
  prescriptionId: string,
): Promise<Blob> {
  const response = await api.get<Blob>(
    `/prescriptions/${encodeURIComponent(prescriptionId)}/pdf`,
    {
      responseType: "blob",
      timeout: 30000,
    },
  );

  return response.data;
}

export async function getPrescriptionAudio(
  prescriptionId: string,
  signal?: AbortSignal,
): Promise<Blob> {
  const response = await api.post<Blob>(
    `/prescriptions/${encodeURIComponent(prescriptionId)}/audio`,
    null,
    {
      responseType: "blob",
      withCredentials: true,
      timeout: 45000,
      signal,
    },
  );

  return response.data;
}