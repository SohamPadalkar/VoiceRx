import { useState } from "react";

import {
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import Header from "./components/Header";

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

        <Header
          doctor={auth.doctor}
          onLogout={handleLogout}
          loggingOut={loggingOut}
        />

        {logoutError && (
          <div
            role="alert"
            className="bg-red-50 p-3 text-center text-sm text-red-700"
          >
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