import { useEffect, useRef, useState } from "react";

import {
  Volume2,
  Play,
  Square,
  LoaderCircle,
  AlertCircle,
  FlaskConical,
} from "lucide-react";

import { getPrescriptionAudio } from "../services/api";

import { getHealth } from "../services/demo";

import {
  speakText,
  stopBrowserSpeech,
  isBrowserSpeechSupported,
} from "../services/browserSpeech";

import type { ConfirmedPrescription } from "../types";


interface PatientAudioPlayerProps {
  confirmed: ConfirmedPrescription;
}


const languageNames = {
  "en-IN": "English",
  "hi-IN": "हिन्दी",
  "mr-IN": "मराठी",
};


export default function PatientAudioPlayer({
  confirmed,
}: PatientAudioPlayerProps) {

  const [demoMode, setDemoMode] =
    useState<boolean | null>(null);

  const [audioUrl, setAudioUrl] = useState("");

  const [loading, setLoading] = useState(false);

  const [speaking, setSpeaking] = useState(false);

  const [error, setError] = useState("");

  const [connectionError, setConnectionError] =
    useState("");

  const [voicesReady, setVoicesReady] =
    useState(false);

  const abortRef = useRef<AbortController | null>(
    null,
  );

  const audioUrlRef = useRef("");

  const activeRef = useRef(true);

  const narration = confirmed.narration_text;

  const language = confirmed.patient.language;


  // ======================================================
  // DETECT DEMO MODE
  // ======================================================

  useEffect(() => {
    activeRef.current = true;

    let active = true;

    getHealth()
      .then((health) => {
        if (active) {
          setDemoMode(health.demo_mode);
        }
      })
      .catch(() => {
        if (active) {
          setConnectionError(
            "Unable to connect to the audio service.",
          );
        }
      });

    return () => {
      active = false;
      activeRef.current = false;
    };
  }, []);


  // ======================================================
  // LOAD BROWSER VOICES
  // ======================================================

  useEffect(() => {
    if (!demoMode || !isBrowserSpeechSupported()) {
      return;
    }

    const synthesis = window.speechSynthesis;

    function updateVoices() {
      setVoicesReady(
        synthesis.getVoices().length > 0,
      );
    }

    updateVoices();

    synthesis.addEventListener(
      "voiceschanged",
      updateVoices,
    );

    return () => {
      synthesis.removeEventListener(
        "voiceschanged",
        updateVoices,
      );
    };
  }, [demoMode]);


  // ======================================================
  // CLEANUP
  // ======================================================

  useEffect(() => {
    return () => {
      abortRef.current?.abort();

      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }

      stopBrowserSpeech();
    };
  }, []);


  // ======================================================
  // DEMO AUDIO PLAYBACK
  // ======================================================

  function playDemoAudio() {
    if (!narration) return;

    setError("");
    setLoading(true);

    speakText({
      text: narration,
      language,

      onStart: () => {
        if (!activeRef.current) return;

        setLoading(false);
        setSpeaking(true);
      },

      onEnd: () => {
        if (!activeRef.current) return;

        setLoading(false);
        setSpeaking(false);
      },

      onError: (message) => {
        if (!activeRef.current) return;

        setLoading(false);
        setSpeaking(false);
        setError(message);
      },
    });
  }


  function stopDemoAudio() {
    stopBrowserSpeech();

    setLoading(false);
    setSpeaking(false);
  }


  // ======================================================
  // LIVE SARVAM AUDIO
  // ======================================================

  async function loadLiveAudio() {
    if (abortRef.current) return;

    setError("");
    setLoading(true);

    const controller = new AbortController();

    abortRef.current = controller;

    try {
      const blob = await getPrescriptionAudio(
        confirmed.prescription_id,
        controller.signal,
      );

      if (controller.signal.aborted) return;

      if (!blob.size) {
        throw new Error("Empty audio response.");
      }

      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }

      const url = URL.createObjectURL(blob);

      audioUrlRef.current = url;

      setAudioUrl(url);

    } catch {
      if (!controller.signal.aborted) {
        setError(
          "Unable to generate audio. Please try again.",
        );
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }

      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  }


  // ======================================================
  // INTERFACE
  // ======================================================

  return (
    <section className="rounded-2xl border border-line bg-primary-light/40 p-5">

      <div className="flex items-center gap-3">

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
          <Volume2 size={24} />
        </div>

        <div className="flex-1">

          <h3 className="font-heading font-bold text-ink">
            Listen to your prescription
          </h3>

          <p className="mt-1 text-xs text-muted">
            Audio instructions · {languageNames[language]}
          </p>

        </div>

      </div>

      {!narration ? (

        <p className="mt-4 text-sm text-muted">
          Audio instructions are unavailable for this
          prescription.
        </p>

      ) : connectionError ? (

        <p className="mt-4 text-sm text-red-600">
          {connectionError}
        </p>

      ) : demoMode === null ? (

        <div className="flex justify-center p-5">
          <LoaderCircle className="animate-spin text-primary" />
        </div>

      ) : demoMode ? (

        <div className="mt-5 space-y-4">

          <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">

            <FlaskConical
              size={16}
              className="shrink-0"
            />

            Demo audio uses your device's installed
            text-to-speech voices.

          </div>

          {speaking || loading ? (

            <button
              type="button"
              onClick={stopDemoAudio}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 font-semibold text-white"
            >
              <Square
                size={18}
                fill="currentColor"
              />

              Stop playback

            </button>

          ) : (

            <button
              type="button"
              disabled={
                !isBrowserSpeechSupported() ||
                !voicesReady
              }
              onClick={playDemoAudio}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
            >
              <Play
                size={18}
                fill="currentColor"
              />

              Play instructions

            </button>

          )}

          {!isBrowserSpeechSupported() && (
            <p className="text-xs text-muted">
              This browser does not support speech playback.
            </p>
          )}

          {isBrowserSpeechSupported() &&
            !voicesReady && (
              <p className="text-xs text-muted">
                Waiting for device speech voices.
                Written instructions remain available.
              </p>
            )}

        </div>

      ) : (

        <div className="mt-5">

          {audioUrl ? (

            <audio
              controls
              src={audioUrl}
              className="w-full"
            />

          ) : (

            <button
              type="button"
              disabled={loading}
              onClick={loadLiveAudio}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3.5 font-semibold text-white hover:bg-primary-dark disabled:opacity-60"
            >

              {loading ? (

                <>
                  <LoaderCircle
                    size={18}
                    className="animate-spin"
                  />

                  Generating audio...
                </>

              ) : (

                <>
                  <Play
                    size={18}
                    fill="currentColor"
                  />

                  Generate audio instructions
                </>

              )}

            </button>

          )}

        </div>

      )}

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle
            size={18}
            className="shrink-0"
          />

          {error}

        </div>
      )}

      {narration && (
        <details className="mt-5 rounded-xl border border-line bg-white p-4">

          <summary className="cursor-pointer text-sm font-semibold text-primary">
            Read written instructions
          </summary>

          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink">
            {narration}
          </p>

        </details>
      )}

    </section>
  );
}