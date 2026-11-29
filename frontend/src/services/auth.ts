import axios from "axios";

import type {
  AuthResponse,
  LoginRequest,
  PatientRegisterRequest,
} from "../types/auth";

const authApi = axios.create({
  baseURL: "/api/auth",
  timeout: 15000,
  withCredentials: true,
});

export async function login(
  credentials: LoginRequest,
): Promise<AuthResponse> {
  const response = await authApi.post<AuthResponse>(
    "/login",
    credentials,
  );

  return response.data;
}

export async function registerPatient(
  details: PatientRegisterRequest,
): Promise<AuthResponse> {
  const response = await authApi.post<AuthResponse>(
    "/register/patient",
    details,
  );

  return response.data;
}

export async function getCurrentUser(): Promise<AuthResponse> {
  const response =
    await authApi.get<AuthResponse>("/me");

  return response.data;
}

export async function logout(): Promise<void> {
  await authApi.post("/logout");
}