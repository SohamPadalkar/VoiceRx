import { useEffect, useRef, useState } from "react";

import {
  Headphones,
  LoaderCircle,
  Volume2,
  AlertCircle,
} from "lucide-react";

import { getPrescriptionAudio } from "../services/api";

import type { ConfirmedPrescription } from "../types";

interface PatientAudioPlayerProps {
  confirmed: ConfirmedPrescription;
}

const labels = {
  "en-IN": {
    title: "Listen to your instructions",
    button: "Generate audio",
    language: "English",
  },
  "hi-IN": {
    title: "अपनी दवा के निर्देश सुनें",
    button: "ऑडियो सुनें",
    language: "हिन्दी",
  },
  "mr-IN": {
    title: "औषधांच्या सूचना ऐका",
    button: "ऑडिओ ऐका",
    language: "मराठी",
  },
};

export default function PatientAudioPlayer({
  confirmed,
}: PatientAudioPlayerProps) {
  const [audioUrl, setAudioUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const urlRef = useRef<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const language = labels[confirmed.patient.language];

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();

      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
      }
    };
  }, []);

  async function loadAudio() {
    if (controllerRef.current || audioUrl) return;

    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setError("");

    try {
      const blob = await getPrescriptionAudio(
        confirmed.prescription_id,
        controller.signal,
      );

      if (controller.signal.aborted) return;

      if (blob.size === 0) {
        throw new Error("Empty audio response.");
      }

      const url = URL.createObjectURL(blob);

      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
      }

      urlRef.current = url;
      setAudioUrl(url);

    } catch {
      if (!controller.signal.aborted) {
        setError(
          "Unable to load audio. Please try again.",
        );
      }
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
      }

      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }

  if (!confirmed.narration_text) {
    return (
      <div className="rounded-xl bg-background p-4 text-sm text-muted">
        Audio instructions are unavailable for this
        older prescription.
      </div>
    );
  }

  return (
    <section className="rounded-2xl border border-primary/20 bg-primary-light p-5">

      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-white">
          <Headphones size={24} />
        </div>

        <div>
          <h3 className="font-heading font-bold text-primary-dark">
            {language.title}
          </h3>

          <p className="mt-1 text-xs text-muted">
            {language.language} · Doctor-reviewed instructions
          </p>
        </div>
      </div>

      {!audioUrl && (
        <button
          type="button"
          onClick={loadAudio}
          disabled={loading}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-white disabled:opacity-60"
        >
          {loading ? (
            <LoaderCircle
              size={19}
              className="animate-spin"
            />
          ) : (
            <Volume2 size={19} />
          )}

          {loading
            ? "Preparing audio..."
            : language.button}
        </button>
      )}

      {audioUrl && (
        <audio
          controls
          preload="metadata"
          src={audioUrl}
          className="mt-5 w-full"
        />
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle
            size={18}
            className="shrink-0"
          />
          {error}
        </div>
      )}

      <p className="mt-4 text-xs leading-relaxed text-muted">
        These audio instructions are generated from your
        confirmed prescription. Contact your doctor if
        anything is unclear.
      </p>

    </section>
  );
}