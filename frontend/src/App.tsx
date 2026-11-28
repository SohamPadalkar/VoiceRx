import { useState } from "react";

import Header from "./components/Header";
import StartPage from "./pages/StartPage";
import RecordingPage from "./pages/RecordingPage";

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

  function handleRecordingComplete(audio: Blob) {
    console.log("Recording captured successfully");
    console.log("Audio size:", audio.size, "bytes");
    console.log("Audio type:", audio.type);

    // API integration comes in M2.3.
    alert("Audio captured successfully!");
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {screen === "start" && (
        <StartPage onStart={startConsultation} />
      )}

      {screen === "recording" && patient && (
        <RecordingPage
          patient={patient}
          onBack={resetConsultation}
          onComplete={handleRecordingComplete}
        />
      )}
    </div>
  );
}