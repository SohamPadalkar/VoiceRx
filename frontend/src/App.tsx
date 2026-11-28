import { useState } from "react";
import Header from "./components/Header";
import StartPage from "./pages/StartPage";

import type { Patient, Screen } from "./types";

export default function App() {
  const [screen, setScreen] = useState<Screen>("start");
  const [patient, setPatient] = useState<Patient | null>(null);

  function startConsultation(patientData: Patient) {
    setPatient(patientData);
    setScreen("recording");
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {screen === "start" && (
        <StartPage onStart={startConsultation} />
      )}

      {screen === "recording" && patient && (
        <main className="mx-auto max-w-lg px-5 py-16 text-center">
          <h2 className="font-heading text-2xl font-bold">
            Consultation started
          </h2>

          <p className="mt-3 text-muted">
            Patient: {patient.name}
          </p>

          <p className="mt-2 text-sm text-muted">
            Language: {patient.language}
          </p>

          <p className="mt-6 text-primary">
            Recording interface coming next.
          </p>

          <button
            onClick={() => {
              setPatient(null);
              setScreen("start");
            }}
            className="mt-8 rounded-xl border border-line bg-white px-6 py-3"
          >
            Go back
          </button>
        </main>
      )}
    </div>
  );
}