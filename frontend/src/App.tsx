import { useRef, useState } from "react";

import Header from "./components/Header";
import StartPage from "./pages/StartPage";
import RecordingPage from "./pages/RecordingPage";
import ReviewPage from "./pages/ReviewPage";

import {
  extractPrescription,
  getApiError,
} from "./services/api";

import type {
  Patient,
  Screen,
  ExtractionResponse,
} from "./types";

export default function App() {
  const [screen, setScreen] =
    useState<Screen>("start");

  const [patient, setPatient] =
    useState<Patient | null>(null);

  const [transcript, setTranscript] =
    useState("");

  const [result, setResult] =
    useState<ExtractionResponse | null>(null);

  const [isProcessing, setIsProcessing] =
    useState(false);

  const [processingError, setProcessingError] =
    useState<string | null>(null);

  const processingRef = useRef(false);

  function startConsultation(patientData: Patient) {
    setPatient(patientData);
    setTranscript("");
    setResult(null);
    setProcessingError(null);
    setScreen("recording");
  }

  function resetConsultation() {
    setPatient(null);
    setTranscript("");
    setResult(null);
    setProcessingError(null);
    setScreen("start");
  }

  async function handleRecordingComplete(
    finalTranscript: string
  ) {
    if (processingRef.current) return;

    processingRef.current = true;

    setTranscript(finalTranscript);
    setIsProcessing(true);
    setProcessingError(null);

    try {
      const extraction =
        await extractPrescription(finalTranscript);

      setResult(extraction);
      setScreen("review");

    } catch (error) {
      setProcessingError(getApiError(error));

    } finally {
      processingRef.current = false;
      setIsProcessing(false);
    }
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
          isProcessing={isProcessing}
          processingError={processingError}
        />
      )}

      {screen === "review" && patient && result && (
        <ReviewPage
          patient={patient}
          result={result}
          transcript={transcript}
          onUpdate={setResult}
          onBack={() => {
            if (
              window.confirm(
                "Discard this draft and start a new recording?"
              )
            ) {
              setResult(null);
              setTranscript("");
              setProcessingError(null);
              setScreen("recording");
            }
          }}
        />
      )}

    </div>
  );
}