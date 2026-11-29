import { useState } from "react";

import {
  LoaderCircle,
  LogOut,
  Stethoscope,
  AlertCircle,
} from "lucide-react";

import { useAuth } from "./hooks/useAuth";
import { getApiError } from "./services/api";

import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import PatientDashboard from "./pages/PatientDashboard";

import DoctorApp from "./DoctorApp";

export default function App() {
  const {
    auth,
    isLoading,
    sessionError,
    signIn,
    signUp,
    signOut,
  } = useAuth();

  const [authScreen, setAuthScreen] =
    useState<"login" | "register">("login");

  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      await signOut();
      setAuthScreen("login");
    } catch (error) {
      setLogoutError(getApiError(error));
    } finally {
      setLoggingOut(false);
    }
  }

  if (isLoading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background">
        <LoaderCircle
          size={36}
          className="animate-spin text-primary"
        />

        <p className="text-sm text-muted">
          Loading VoiceRx...
        </p>
      </main>
    );
  }

  if (sessionError && !auth) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-5">
        <AlertCircle size={32} className="text-red-500" />

        <p className="text-center text-sm text-muted">
          {sessionError}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="rounded-xl bg-primary px-6 py-3 text-white"
        >
          Retry
        </button>
      </main>
    );
  }

  if (!auth) {
    if (authScreen === "register") {
      return (
        <RegisterPage
          onRegister={signUp}
          onBack={() => setAuthScreen("login")}
        />
      );
    }

    return (
      <LoginPage
        onLogin={signIn}
        onRegister={() => setAuthScreen("register")}
      />
    );
  }

  if (auth.user.role === "patient" && auth.patient) {
    return (
      <div className="min-h-screen bg-background">
        {logoutError && (
          <div role="alert" className="bg-red-50 p-3 text-center text-sm text-red-700">
            {logoutError}
          </div>
        )}

        <PatientDashboard
          patient={auth.patient}
          onLogout={handleLogout}
        />
      </div>
    );
  }

  if (auth.user.role === "doctor" && auth.doctor) {
    return (
      <div className="min-h-screen bg-background">

        <div className="border-b border-line bg-white px-5 py-3">
          <div className="mx-auto flex max-w-6xl items-center justify-between">

            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary-light p-2 text-primary">
                <Stethoscope size={20} />
              </div>

              <div>
                <p className="text-sm font-semibold text-ink">
                  {auth.doctor.full_name}
                </p>

                <p className="text-xs text-muted">
                  {auth.doctor.clinic_name}
                </p>
              </div>
            </div>

            <button
              disabled={loggingOut}
              onClick={() => {
                if (
                  window.confirm(
                    "Log out? Any unfinished consultation will be discarded.",
                  )
                ) {
                  void handleLogout();
                }
              }}
              className="flex items-center gap-2 rounded-xl border border-line px-4 py-2 text-sm text-muted disabled:opacity-50"
            >
              <LogOut size={16} />
              {loggingOut ? "Logging out..." : "Logout"}
            </button>

          </div>
        </div>

        {logoutError && (
          <div role="alert" className="bg-red-50 p-3 text-center text-sm text-red-700">
            {logoutError}
          </div>
        )}

        <DoctorApp key={auth.user.user_id} />

      </div>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <p>Unable to load your account profile.</p>

      <button
        disabled={loggingOut}
        onClick={handleLogout}
        className="rounded-xl bg-primary px-5 py-3 text-white"
      >
        Sign out
      </button>

      {logoutError && (
        <p role="alert" className="text-sm text-red-700">
          {logoutError}
        </p>
      )}
    </main>
  );
}