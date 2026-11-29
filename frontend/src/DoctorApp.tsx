import { useRef, useState } from "react";

import Header from "./components/Header";

import StartPage from "./pages/StartPage";
import RecordingPage from "./pages/RecordingPage";
import ReviewPage from "./pages/ReviewPage";
import DonePage from "./pages/DonePage";

import {
  extractPrescription,
  getApiError,
} from "./services/api";

import type {
  Patient,
  Screen,
  ExtractionResponse,
  ConfirmedPrescription,
} from "./types";

export default function DoctorApp() {
  const [screen, setScreen] =
    useState<Screen>("start");

  const [patient, setPatient] =
    useState<Patient | null>(null);

  const [transcript, setTranscript] =
    useState("");

  const [result, setResult] =
    useState<ExtractionResponse | null>(null);

  const [confirmed, setConfirmed] =
    useState<ConfirmedPrescription | null>(null);

  const [isProcessing, setIsProcessing] =
    useState(false);

  const [processingError, setProcessingError] =
    useState("");

  const processingRef = useRef(false);

  // Reset consultation state

  function resetConsultation() {
    setPatient(null);
    setTranscript("");
    setResult(null);
    setConfirmed(null);
    setIsProcessing(false);
    setProcessingError("");

    processingRef.current = false;

    setScreen("start");
  }

  // Start consultation

  function handleStart(newPatient: Patient) {
    setPatient(newPatient);
    setTranscript("");
    setResult(null);
    setConfirmed(null);
    setProcessingError("");
    setIsProcessing(false);

    processingRef.current = false;

    setScreen("recording");
  }

  // Return from recording to registration

  function handleRecordingBack() {
    if (processingRef.current) return;

    resetConsultation();
  }

  // Generate prescription from transcript

  async function handleRecordingComplete(
    finalTranscript: string
  ) {
    if (processingRef.current) return;

    if (!finalTranscript.trim()) {
      setProcessingError(
        "The consultation transcript is empty."
      );

      return;
    }

    processingRef.current = true;

    setTranscript(finalTranscript);
    setIsProcessing(true);
    setProcessingError("");

    try {
      const extracted =
        await extractPrescription(finalTranscript);

      setResult(extracted);
      setScreen("review");

    } catch (error) {
      setProcessingError(
        getApiError(error)
      );

      // Stay on the recording page so the
      // doctor can retry without losing the
      // completed consultation transcript.

    } finally {
      processingRef.current = false;

      setIsProcessing(false);
    }
  }

  // Return from review to recording

  function handleReviewBack() {
    const shouldDiscard = window.confirm(
      "Return to recording? The current prescription draft and its corrections will be discarded."
    );

    if (!shouldDiscard) return;

    setResult(null);
    setConfirmed(null);
    setTranscript("");
    setProcessingError("");
    setIsProcessing(false);

    setScreen("recording");
  }

  // Update prescription after corrections

  function handlePrescriptionUpdate(
    updated: ExtractionResponse
  ) {
    setResult(updated);
    setConfirmed(null);
  }

  // Doctor successfully confirms prescription

  function handleConfirmed(
    confirmedPrescription: ConfirmedPrescription
  ) {
    setConfirmed(confirmedPrescription);

    // Clear the editable draft and transcript.
    // The completion page uses the confirmed
    // prescription snapshot instead.

    setResult(null);
    setTranscript("");
    setProcessingError("");

    setScreen("done");
  }

  // Start consultation for the next patient

  function handleNewConsultation() {
    resetConsultation();
  }

  return (
    <div className="min-h-screen bg-background">

      <Header />

      {/* STEP 01 — Patient registration */}

      {screen === "start" && (
        <StartPage
          onStart={handleStart}
        />
      )}

      {/* STEP 02 — Consultation recording */}

      {screen === "recording" && patient && (
        <RecordingPage
          patient={patient}
          onBack={handleRecordingBack}
          onComplete={handleRecordingComplete}
          isProcessing={isProcessing}
          processingError={processingError}
        />
      )}

      {/* STEP 03 — Prescription review */}

      {screen === "review" && patient && result && (
        <ReviewPage
          patient={patient}
          result={result}
          transcript={transcript}
          onBack={handleReviewBack}
          onUpdate={handlePrescriptionUpdate}
          onConfirmed={handleConfirmed}
        />
      )}

      {/* STEP 04 — Confirmed prescription */}

      {screen === "done" && confirmed && (
        <DonePage
          confirmed={confirmed}
          onNewConsultation={handleNewConsultation}
        />
      )}

    </div>
  );
}