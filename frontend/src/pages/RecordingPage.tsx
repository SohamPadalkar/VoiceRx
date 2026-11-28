import { useEffect, useState } from "react";

import {
  ArrowLeft,
  Mic,
  Square,
  UserRound,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  ArrowRight,
} from "lucide-react";

import { useRecorder } from "../hooks/useRecorder";
import type { Patient } from "../types";

interface RecordingPageProps {
  patient: Patient;
  onBack: () => void;
  onComplete: (audio: Blob) => void;
}

const languageLabels = {
  "hi-IN": "Hindi",
  "mr-IN": "Marathi",
  "en-IN": "English",
};

export default function RecordingPage({
  patient,
  onBack,
  onComplete,
}: RecordingPageProps) {

  const {
    isRecording,
    isStarting,
    seconds,
    audioBlob,
    error,
    startRecording,
    stopRecording,
  } = useRecorder();

  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!audioBlob) {
      setAudioUrl(null);
      return;
    }

    const url = URL.createObjectURL(audioBlob);
    setAudioUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [audioBlob]);

  const formattedTime =
    `${Math.floor(seconds / 60).toString().padStart(2, "0")}:` +
    `${(seconds % 60).toString().padStart(2, "0")}`;

  function handleBack() {
    if (isRecording || audioBlob) {
      if (!window.confirm("Discard this recording?")) return;
    }

    stopRecording();
    onBack();
  }

  return (
    <main className="mx-auto max-w-lg px-5 py-8">

      {/* Navigation */}

      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={handleBack}
          className="flex items-center gap-2 text-sm text-muted hover:text-ink"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <span className="flex items-center gap-2 text-xs font-semibold text-primary">
          <span className="h-2 w-2 rounded-full bg-primary" />
          Consultation in progress
        </span>
      </div>

      {/* Patient information */}

      <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-sm">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-primary">
          <UserRound size={23} />
        </div>

        <div>
          <h2 className="font-heading font-bold">
            {patient.name}
          </h2>

          <p className="mt-1 text-xs text-muted">
            Patient · {languageLabels[patient.language]}
          </p>
        </div>
      </div>

      {/* Microphone interface */}

      <section className="flex flex-col items-center py-10">

        <div className="relative flex h-48 w-48 items-center justify-center">

          <div
            className={`absolute inset-0 rounded-full bg-primary/5 ${
              isRecording ? "mic-pulse" : ""
            }`}
          />

          <div
            className={`absolute inset-4 rounded-full bg-primary/10 ${
              isRecording ? "mic-pulse" : ""
            }`}
          />

          <div className="absolute inset-8 rounded-full bg-primary/15" />

          <button
            type="button"
            aria-label={
              isRecording ? "Stop recording" : "Start recording"
            }
            disabled={isStarting}
            onClick={
              isRecording ? stopRecording : startRecording
            }
            className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/20 transition hover:bg-primary-dark active:scale-95 disabled:opacity-50"
          >
            {audioBlob && !isRecording ? (
              <CheckCircle2 size={40} />
            ) : (
              <Mic size={40} strokeWidth={1.8} />
            )}
          </button>
        </div>

        {/* Timer */}

        <p className="mt-5 font-heading text-5xl font-extrabold tabular-nums tracking-tight">
          {formattedTime}
        </p>

        <h3 className="mt-4 font-heading text-xl font-bold text-primary">
          {isStarting
            ? "Accessing microphone..."
            : isRecording
              ? "Listening to you..."
              : audioBlob
                ? "Recording complete"
                : "Ready to listen"}
        </h3>

        <p className="mt-2 text-center text-sm text-muted">
          {isRecording
            ? "Speak naturally in Hindi, Marathi or English."
            : audioBlob
              ? "Review your recording before continuing."
              : "Tap the microphone to begin recording."}
        </p>

        {/* Decorative waveform */}

        <div
          aria-hidden="true"
          className="mt-8 flex h-12 items-center justify-center gap-1"
        >
          {Array.from({ length: 36 }, (_, index) => (
            <div
              key={index}
              className={`w-1 rounded-full ${
                isRecording
                  ? "wave-bar bg-primary"
                  : "bg-primary/20"
              }`}
              style={{
                height: `${8 + Math.abs(Math.sin(index * 1.7)) * 36}px`,
                animationDelay: `${index * 0.045}s`,
                transform: isRecording ? undefined : "scaleY(0.3)",
              }}
            />
          ))}
        </div>

        <p className="mt-3 text-xs text-muted">
          Maximum recording: 28 seconds
        </p>

      </section>

      {/* Error message */}

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={19} className="shrink-0" />
          {error}
        </div>
      )}

      {/* Audio preview */}

      {audioUrl && !isRecording && (
        <div className="mb-5 rounded-xl border border-line bg-white p-4">
          <p className="mb-3 text-sm font-semibold">
            Recorded audio
          </p>

          <audio
            controls
            src={audioUrl}
            className="w-full"
          />
        </div>
      )}

      {/* Main controls */}

      <div className="space-y-3">

        {isRecording ? (
          <button
            onClick={stopRecording}
            className="flex w-full items-center justify-center gap-3 rounded-xl bg-primary py-4 font-semibold text-white hover:bg-primary-dark"
          >
            <Square size={18} fill="currentColor" />
            Stop recording
          </button>
        ) : audioBlob ? (
          <>
            <button
              disabled={audioBlob.size === 0}
              onClick={() => onComplete(audioBlob)}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-primary py-4 font-semibold text-white hover:bg-primary-dark disabled:opacity-40"
            >
              Generate prescription
              <ArrowRight size={19} />
            </button>

            <button
              onClick={startRecording}
              disabled={isStarting}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-white py-3.5 text-sm font-semibold"
            >
              <RotateCcw size={16} />
              Record again
            </button>
          </>
        ) : (
          <button
            onClick={startRecording}
            disabled={isStarting}
            className="flex w-full items-center justify-center gap-3 rounded-xl bg-primary py-4 font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
          >
            <Mic size={20} />
            {isStarting ? "Connecting..." : "Start recording"}
          </button>
        )}

      </div>

      <p className="mt-6 text-center text-xs leading-relaxed text-muted">
        AI-generated prescriptions require doctor verification
        before confirmation.
      </p>

    </main>
  );
}