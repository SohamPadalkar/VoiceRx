import { useState } from "react";
import type { FormEvent } from "react";

import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import type {
  Language,
  PatientRegisterRequest,
} from "../types/auth";

import { getApiError } from "../services/api";

interface RegisterPageProps {
  onRegister: (
    details: PatientRegisterRequest,
  ) => Promise<unknown>;
  onBack: () => void;
}

const inputClass =
  "w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10";

export default function RegisterPage({
  onRegister,
  onBack,
}: RegisterPageProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [language, setLanguage] = useState<Language>("en-IN");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await onRegister({
        full_name: fullName.trim(),
        email: email.trim(),
        phone: `+91${phone}`,
        password,
        language,
      });
    } catch (error) {
      setError(getApiError(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-5">
      <div className="w-full max-w-lg">

        <button
          onClick={onBack}
          disabled={loading}
          className="mb-6 flex items-center gap-2 text-sm text-muted hover:text-primary"
        >
          <ArrowLeft size={18} />
          Back to sign in
        </button>

        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white">
            <AudioLines size={28} />
          </div>

          <h1 className="font-heading text-3xl font-bold text-ink">
            Create your account
          </h1>

          <p className="mt-2 text-sm text-muted">
            All your prescriptions, in one place.
          </p>
        </div>

        <div className="rounded-3xl border border-line bg-white p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label htmlFor="fullName" className="mb-2 block text-sm font-medium">
                Full name
              </label>

              <input
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                autoComplete="name"
                minLength={2}
                maxLength={100}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="registerEmail" className="mb-2 block text-sm font-medium">
                Email address
              </label>

              <input
                id="registerEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="phone" className="mb-2 block text-sm font-medium">
                Mobile number
              </label>

              <div className="flex gap-2">
                <div className="flex items-center rounded-xl border border-line px-4 text-sm text-muted">
                  +91
                </div>

                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  value={phone}
                  onChange={(e) =>
                    setPhone(
                      e.target.value.replace(/\D/g, "").slice(0, 10),
                    )
                  }
                  placeholder="9876543210"
                  required
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Preferred language
              </label>

              <p className="mb-3 text-xs text-muted">
                Choose the language for your voice instructions.
              </p>

              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["en-IN", "English"],
                    ["hi-IN", "हिन्दी"],
                    ["mr-IN", "मराठी"],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={language === value}
                    onClick={() => setLanguage(value)}
                    className={`rounded-xl border px-3 py-3 text-sm font-medium transition ${
                      language === value
                        ? "border-primary bg-primary-light text-primary"
                        : "border-line text-muted"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="newPassword" className="mb-2 block text-sm font-medium">
                Password
              </label>

              <input
                id="newPassword"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                minLength={8}
                maxLength={128}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="mb-2 block text-sm font-medium">
                Confirm password
              </label>

              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                required
                className={inputClass}
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"
              >
                <AlertCircle size={18} className="shrink-0" />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 font-semibold text-white hover:bg-primary-dark disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={19} className="animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight size={19} />
                </>
              )}
            </button>

          </form>
        </div>

        <p className="mt-5 text-center text-xs text-muted">
          Already registered?{" "}
          <button
            onClick={onBack}
            disabled={loading}
            className="font-semibold text-primary"
          >
            Sign in
          </button>
        </p>

      </div>
    </main>
  );
}