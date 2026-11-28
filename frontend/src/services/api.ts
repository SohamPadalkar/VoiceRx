import axios from "axios";

import type {
  ExtractionResponse,
} from "../types";

const api = axios.create({
  baseURL: "/api",
  timeout: 40000,
  headers: {
    "Content-Type": "application/json",
  },
});

export async function extractPrescription(
  transcript: string
): Promise<ExtractionResponse> {

  if (!transcript.trim()) {
    throw new Error("The consultation transcript is empty.");
  }

  const response = await api.post<ExtractionResponse>(
    "/prescriptions/extract",
    {
      transcript: transcript.trim(),
    }
  );

  return response.data;
}

export function getApiError(error: unknown): string {

  if (axios.isAxiosError(error)) {

    if (error.code === "ECONNABORTED") {
      return "The AI provider took too long. Please try again.";
    }

    const detail = error.response?.data?.detail;

    if (typeof detail === "string") {
      return detail;
    }

    if (!error.response) {
      return "Unable to connect to the VoiceRx server.";
    }
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}