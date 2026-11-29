import axios from "axios";

export interface DemoCase {
  id: string;
  title: string;
  language: "en-IN" | "hi-IN" | "mr-IN";
  transcript: string;
}

export interface HealthResponse {
  status: string;
  service: string;
  version: string;
  demo_mode: boolean;
  providers: {
    sarvam: boolean;
    gemini: boolean;
  };
}

export async function getHealth(): Promise<HealthResponse> {
  const response = await axios.get<HealthResponse>(
    "/api/health",
    {
      withCredentials: true,
      timeout: 10000,
    },
  );

  return response.data;
}

export async function getDemoCases(): Promise<DemoCase[]> {
  const response = await axios.get<DemoCase[]>(
    "/api/demo/cases",
    {
      withCredentials: true,
      timeout: 10000,
    },
  );

  return response.data;
}