import { useState } from "react";

import Header from "./components/Header";
import StartPage from "./pages/StartPage";
import StreamingTestPage from "./pages/StreamingTestPage";

import type { Patient, Screen } from "./types";

export default function App() {
  const [screen, setScreen] = useState<Screen>("start");
  const [patient, setPatient] = useState<Patient | null>(null);

  function startConsultation(patientData: Patient) {
    setPatient(patientData);
    setScreen("recording");
  }

  function resetConsultation() {
    setPatient(null);
    setScreen("start");
  }



  return (
    <div className="min-h-screen bg-background">
      <Header />

      {screen === "start" && (
        <StartPage onStart={startConsultation} />
      )}

      {screen === "recording" && patient && (
        <StreamingTestPage
          onBack={resetConsultation}
        />
      )}
    </div>
  );
}