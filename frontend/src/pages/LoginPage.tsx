import { useState } from "react";
import type { FormEvent } from "react";

import {
  Stethoscope,
  HeartPulse,
  Eye,
  EyeOff,
  LoaderCircle,
  ArrowRight,
  AlertCircle,
  AudioLines,
} from "lucide-react";

import type { LoginRequest } from "../types/auth";
import { getApiError } from "../services/api";

import DemoLogin from "../components/DemoLogin";

interface LoginPageProps {
  onLogin: (credentials: LoginRequest) => Promise<unknown>;
  onRegister: () => void;
}

export default function LoginPage({
  onLogin,
  onRegister,
}: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      await onLogin({
        email: email.trim(),
        password,
      });
    } catch (error) {
      setError(getApiError(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-5">
      <div className="w-full max-w-md">

        {/* Branding */}
        <div className="text-center mb-8">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-white">
            <AudioLines size={32} />
          </div>

          <h1 className="font-heading text-4xl font-bold text-ink">
            Voice<span className="text-primary">Rx</span>
          </h1>

          <p className="mt-2 text-sm text-muted">
            Your health. Your voice. Your language.
          </p>
        </div>

        {/* Account types */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="rounded-2xl border border-line bg-white p-4">
            <Stethoscope className="text-primary mb-3" />

            <h3 className="font-semibold text-ink">
              For doctors
            </h3>

            <p className="text-xs text-muted mt-1">
              Smarter consultations
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-white p-4">
            <HeartPulse className="text-primary mb-3" />

            <h3 className="font-semibold text-ink">
              For patients
            </h3>

            <p className="text-xs text-muted mt-1">
              Accessible healthcare
            </p>
          </div>
        </div>

        {/* Login form */}
        <div className="rounded-3xl border border-line bg-white p-7 shadow-sm">
          <h2 className="font-heading text-2xl font-bold text-ink">
            Welcome back
          </h2>

          <p className="mt-1 mb-6 text-sm text-muted">
            Sign in to your VoiceRx account.
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label
                htmlFor="email"
                className="block mb-2 text-sm font-medium text-ink"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full rounded-xl border border-line px-4 py-3 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block mb-2 text-sm font-medium text-ink"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full rounded-xl border border-line px-4 py-3 pr-12 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                />

                <button
                  type="button"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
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
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 font-semibold text-white transition hover:bg-primary-dark disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={19} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={19} />
                </>
              )}
            </button>
          </form>

          <DemoLogin
            onLogin={onLogin}
            disabled={loading}
          />

          <div className="mt-6 text-center text-sm text-muted">
            New patient?{" "}
            <button
              type="button"
              onClick={onRegister}
              className="font-semibold text-primary hover:underline"
            >
              Create an account
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          Voice-first healthcare, built for Bharat.
        </p>
      </div>
    </main>
  );
}