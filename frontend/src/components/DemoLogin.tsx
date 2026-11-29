import { useEffect, useState } from "react";

import {
  Stethoscope,
  UserRound,
  FlaskConical,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

import { getHealth } from "../services/demo";
import type { LoginRequest } from "../types/auth";

interface DemoLoginProps {
  onLogin: (credentials: LoginRequest) => Promise<unknown>;
  disabled?: boolean;
}

export default function DemoLogin({
  onLogin,
  disabled = false,
}: DemoLoginProps) {
  const [demoMode, setDemoMode] = useState(false);

  const [loadingRole, setLoadingRole] = useState<
    "doctor" | "patient" | null
  >(null);

  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getHealth()
      .then((health) => {
        if (active) {
          setDemoMode(health.demo_mode);
        }
      })
      .catch(() => {
        if (active) setDemoMode(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleDemoLogin(
    role: "doctor" | "patient",
  ) {
    if (loadingRole || disabled) return;

    setError("");
    setLoadingRole(role);

    try {
      await onLogin({
        email: `${role}@voicerx.demo`,
        password: "VoiceRxDemo123",
      });
    } catch {
      setError(
        "Demo login failed. Please check the backend.",
      );
    } finally {
      setLoadingRole(null);
    }
  }

  if (!demoMode) return null;

  return (
    <section className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">

      <div className="flex items-center gap-3">

        <FlaskConical
          size={23}
          className="text-amber-700"
        />

        <div>
          <h3 className="font-heading font-bold text-amber-900">
            Explore VoiceRx
          </h3>

          <p className="text-xs text-amber-700">
            Interactive demo · No API keys required
          </p>
        </div>

      </div>

      <p className="mt-3 text-sm leading-relaxed text-amber-800">
        Experience VoiceRx from both sides of a
        consultation using fictional patient data.
      </p>

      <div className="mt-4 space-y-3">

        <button
          type="button"
          disabled={disabled || loadingRole !== null}
          onClick={() => handleDemoLogin("doctor")}
          className="flex w-full items-center gap-3 rounded-xl border border-line bg-white p-4 text-left transition hover:border-primary disabled:opacity-50"
        >

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
            <Stethoscope size={22} />
          </div>

          <div className="flex-1">

            <p className="font-semibold text-ink">
              Try as a doctor
            </p>

            <p className="mt-1 text-xs text-muted">
              Create and review prescriptions
            </p>

          </div>

          {loadingRole === "doctor" ? (
            <LoaderCircle
              size={19}
              className="animate-spin text-primary"
            />
          ) : (
            <ArrowRight
              size={19}
              className="text-primary"
            />
          )}

        </button>

        <button
          type="button"
          disabled={disabled || loadingRole !== null}
          onClick={() => handleDemoLogin("patient")}
          className="flex w-full items-center gap-3 rounded-xl border border-line bg-white p-4 text-left transition hover:border-primary disabled:opacity-50"
        >

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
            <UserRound size={22} />
          </div>

          <div className="flex-1">

            <p className="font-semibold text-ink">
              Try as a patient
            </p>

            <p className="mt-1 text-xs text-muted">
              View prescriptions and listen to instructions
            </p>

          </div>

          {loadingRole === "patient" ? (
            <LoaderCircle
              size={19}
              className="animate-spin text-primary"
            />
          ) : (
            <ArrowRight
              size={19}
              className="text-primary"
            />
          )}

        </button>

      </div>

      {error && (
        <p
          role="alert"
          className="mt-3 text-sm text-red-600"
        >
          {error}
        </p>
      )}

      <p className="mt-4 text-center text-xs text-amber-700">
        Demonstration environment. Do not enter real
        patient information.
      </p>

    </section>
  );
}