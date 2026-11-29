import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  ArrowLeft,
  Mic,
  Square,
  UserRound,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  ArrowRight,
  AudioLines,
  LoaderCircle,
  FlaskConical,
} from "lucide-react";

import DemoConsultations from "../components/DemoConsultations";

import { getHealth } from "../services/demo";

import { useStreamingRecorder } from "../hooks/useStreamingRecorder";

import {
  parseTranscript,
  getFinalTranscript,
} from "../services/transcript";

import type { Patient } from "../types";


interface RecordingPageProps {
  patient: Patient;
  onBack: () => void;
  onComplete: (transcript: string) => void;
  isProcessing: boolean;
  processingError: string | null;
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
  isProcessing,
  processingError,
}: RecordingPageProps) {

  // ======================================================
  // DEMO MODE DETECTION
  // ======================================================

  const [demoMode, setDemoMode] = useState<boolean | null>(
    null,
  );

  const [healthError, setHealthError] = useState("");

  const [healthRetry, setHealthRetry] = useState(0);

  useEffect(() => {
    let active = true;

    getHealth()
      .then((health) => {
        if (active) {
          setDemoMode(health.demo_mode);
          setHealthError("");
        }
      })
      .catch(() => {
        if (active) {
          setHealthError(
            "Unable to connect to VoiceRx. Please try again.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [healthRetry]);


  // ======================================================
  // LIVE RECORDING
  // ======================================================

  const {
    status,
    seconds,
    events,
    error,
    startRecording,
    stopRecording,
  } = useStreamingRecorder();

  const transcriptEndRef = useRef<HTMLDivElement>(null);

  const segments = useMemo(
    () => parseTranscript(events),
    [events],
  );

  const finalTranscript = useMemo(
    () => getFinalTranscript(segments),
    [segments],
  );

  const hasUnfinishedSegments = segments.some(
    (segment) => !segment.isFinal,
  );

  const isRecording = status === "recording";

  const isBusy =
    status === "connecting" ||
    status === "finishing" ||
    isProcessing;

  const formattedTime =
    `${Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0")}:` +
    `${(seconds % 60)
      .toString()
      .padStart(2, "0")}`;

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }, [segments]);


  // ======================================================
  // NAVIGATION
  // ======================================================

  function handleBack() {
    if (isProcessing) return;

    if (status !== "idle") {
      if (!window.confirm("Discard this consultation?")) {
        return;
      }
    }

    onBack();
  }

  const statusLabel = {
    idle: "Ready to listen",
    connecting: "Connecting microphone...",
    recording: "Listening to you...",
    finishing: "Finalising transcript...",
    completed: "Recording complete",
    error: "Recording interrupted",
  }[status];


  // ======================================================
  // PAGE
  // ======================================================

  return (
    <main className="mx-auto max-w-2xl px-5 py-8">

      {/* Navigation */}

      <div className="mb-6 flex items-center justify-between">

        <button
          type="button"
          onClick={handleBack}
          disabled={isProcessing}
          className="flex items-center gap-2 text-sm text-muted disabled:opacity-40"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        {demoMode === true ? (
          <span className="flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
            <FlaskConical size={14} />
            Demo mode
          </span>
        ) : (
          <span className="flex items-center gap-2 text-xs font-semibold text-primary">
            <span className="h-2 w-2 rounded-full bg-primary" />
            Consultation in progress
          </span>
        )}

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


      {/* Backend connection error */}

      {healthError ? (

        <section className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5">

          <div
            role="alert"
            className="flex items-start gap-3 text-sm text-red-700"
          >
            <AlertCircle
              size={20}
              className="shrink-0"
            />

            <div>
              <p className="font-semibold">
                Connection unavailable
              </p>

              <p className="mt-1">
                {healthError}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setHealthError("");
              setDemoMode(null);
              setHealthRetry((previous) => previous + 1);
            }}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-white py-3 text-sm font-semibold text-red-700"
          >
            <RotateCcw size={16} />
            Retry connection
          </button>

        </section>

      ) : demoMode === null ? (

        /* Loading state */

        <section className="flex flex-col items-center justify-center gap-4 py-16">

          <LoaderCircle
            size={32}
            className="animate-spin text-primary"
          />

          <p className="text-sm text-muted">
            Connecting to VoiceRx...
          </p>

        </section>

      ) : demoMode ? (

        /* =================================================
           DEMO MODE INTERFACE
           ================================================= */

        <div className="mt-6 space-y-5">

          <DemoConsultations
            onSelect={onComplete}
            disabled={isProcessing}
          />

          {isProcessing && (
            <div className="flex items-center justify-center gap-3 rounded-xl border border-line bg-white p-4 text-sm font-semibold text-primary">

              <LoaderCircle
                size={20}
                className="animate-spin"
              />

              Generating sample prescription...

            </div>
          )}

          {processingError && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle
                size={19}
                className="shrink-0"
              />

              {processingError}

            </div>
          )}

          <p className="text-center text-xs leading-relaxed text-muted">
            Demo mode uses fictional consultations and
            simulated extraction. Do not enter real patient
            information. All prescriptions require doctor
            verification before confirmation.
          </p>

        </div>

      ) : (

        /* =================================================
           LIVE RECORDING INTERFACE
           ================================================= */

        <>

          {/* Microphone */}

          <section className="flex flex-col items-center py-8">

            <div className="relative flex h-40 w-40 items-center justify-center">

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
                  isRecording
                    ? "Stop recording"
                    : "Start recording"
                }
                disabled={isBusy || status === "completed"}
                onClick={
                  isRecording
                    ? stopRecording
                    : startRecording
                }
                className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/20 transition hover:bg-primary-dark disabled:opacity-60"
              >
                {isBusy ? (
                  <LoaderCircle
                    size={32}
                    className="animate-spin"
                  />
                ) : status === "completed" ? (
                  <CheckCircle2 size={34} />
                ) : (
                  <Mic size={34} />
                )}
              </button>

            </div>

            <p className="mt-4 font-heading text-5xl font-extrabold tabular-nums">
              {formattedTime}
            </p>

            <h3 className="mt-3 font-heading text-xl font-bold text-primary">
              {isProcessing
                ? "Generating prescription..."
                : statusLabel}
            </h3>

            <p className="mt-2 text-center text-sm text-muted">
              Speak naturally in Hindi, Marathi or English.
            </p>


            {/* Decorative waveform */}

            <div
              aria-hidden="true"
              className="mt-6 flex h-10 items-center gap-1"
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
                    height: `${
                      6 +
                      Math.abs(Math.sin(index * 1.7)) * 30
                    }px`,
                    animationDelay: `${index * 0.045}s`,
                    transform: isRecording
                      ? undefined
                      : "scaleY(0.3)",
                  }}
                />
              ))}
            </div>

          </section>


          {/* Live transcript */}

          <section className="mb-5 overflow-hidden rounded-2xl border border-line bg-white shadow-sm">

            <div className="flex items-center justify-between border-b border-line px-5 py-4">

              <div className="flex items-center gap-2">

                <AudioLines
                  size={19}
                  className="text-primary"
                />

                <h3 className="font-heading font-bold">
                  Live transcript
                </h3>

              </div>

              {isRecording && (
                <span className="flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-primary">

                  <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />

                  Live

                </span>
              )}

              {status === "completed" && (
                <span className="text-xs font-semibold text-primary">
                  Completed
                </span>
              )}

            </div>

            <div className="min-h-36 max-h-64 space-y-3 overflow-y-auto p-5">

              {segments.length === 0 && (
                <div className="py-8 text-center text-sm text-muted">
                  Your conversation will appear here
                  as you speak.
                </div>
              )}

              {segments.map((segment) => (
                <p
                  key={segment.index}
                  className={`text-sm leading-relaxed ${
                    segment.isFinal
                      ? "text-ink"
                      : "italic text-muted"
                  }`}
                >
                  {segment.text}
                </p>
              ))}

              <div ref={transcriptEndRef} />

            </div>

            <div className="border-t border-line bg-background px-5 py-3 text-xs text-muted">

              {
                segments.filter(
                  (segment) => segment.isFinal,
                ).length
              }{" "}

              finalised utterances

            </div>

          </section>


          {/* Errors */}

          {(error || processingError) && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle
                size={19}
                className="shrink-0"
              />

              {error || processingError}

            </div>
          )}

          {status === "completed" &&
            (!finalTranscript || hasUnfinishedSegments) && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
              >
                The transcript is empty or incomplete.
                Please record again before generating
                a prescription.
              </div>
            )}


          {/* Recording controls */}

          <div className="space-y-3">

            {status === "recording" ? (

              <button
                type="button"
                onClick={stopRecording}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-primary py-4 font-semibold text-white hover:bg-primary-dark"
              >
                <Square
                  size={18}
                  fill="currentColor"
                />

                Stop recording

              </button>

            ) : status === "completed" ? (

              <>

                <button
                  type="button"
                  disabled={
                    isProcessing ||
                    !finalTranscript.trim() ||
                    hasUnfinishedSegments
                  }
                  onClick={() => onComplete(finalTranscript)}
                  className="flex w-full items-center justify-center gap-3 rounded-xl bg-primary py-4 font-semibold text-white hover:bg-primary-dark disabled:opacity-40"
                >

                  {isProcessing ? (

                    <>
                      <LoaderCircle
                        size={20}
                        className="animate-spin"
                      />

                      Generating prescription...
                    </>

                  ) : (

                    <>
                      {processingError
                        ? "Retry generation"
                        : "Generate prescription"}

                      <ArrowRight size={19} />
                    </>

                  )}

                </button>

                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => {
                    if (
                      window.confirm(
                        "Discard this transcript and record again?",
                      )
                    ) {
                      startRecording();
                    }
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-white py-3.5 text-sm font-semibold disabled:opacity-40"
                >
                  <RotateCcw size={16} />

                  Record again

                </button>

              </>

            ) : (

              <button
                type="button"
                disabled={isBusy}
                onClick={startRecording}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-primary py-4 font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
              >

                {isBusy ? (
                  <LoaderCircle
                    size={20}
                    className="animate-spin"
                  />
                ) : (
                  <Mic size={20} />
                )}

                {status === "connecting"
                  ? "Connecting..."
                  : status === "finishing"
                    ? "Finalising transcript..."
                    : status === "error"
                      ? "Restart recording"
                      : "Start recording"}

              </button>

            )}

          </div>

          <p className="mt-6 text-center text-xs leading-relaxed text-muted">
            AI-generated prescriptions require doctor
            verification before confirmation.
          </p>

        </>

      )}

    </main>
  );
}