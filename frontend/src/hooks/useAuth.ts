import { useEffect, useState } from "react";
import axios from "axios";

import {
  login,
  logout,
  registerPatient,
  getCurrentUser,
} from "../services/auth";

import type {
  AuthResponse,
  LoginRequest,
  PatientRegisterRequest,
} from "../types/auth";

export function useAuth() {
  const [auth, setAuth] =
    useState<AuthResponse | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const profile = await getCurrentUser();

        if (active) {
          setAuth(profile);
        }
      } catch (error) {
        if (!active) return;

        setAuth(null);

        if (
          !axios.isAxiosError(error) ||
          error.response?.status !== 401
        ) {
          setSessionError(
            "Unable to connect to VoiceRx. Please retry.",
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  async function signIn(credentials: LoginRequest) {
    const profile = await login(credentials);

    setAuth(profile);
    setSessionError("");

    return profile;
  }

  async function signUp(details: PatientRegisterRequest) {
    const profile = await registerPatient(details);

    setAuth(profile);
    setSessionError("");

    return profile;
  }

  async function signOut() {
    await logout();
    setAuth(null);
  }

  return {
    auth,
    isLoading,
    sessionError,
    signIn,
    signUp,
    signOut,
    isAuthenticated: auth !== null,
    isDoctor: auth?.user.role === "doctor",
    isPatient: auth?.user.role === "patient",
  };
}