import { useEffect, useRef, useState } from "react";

import {
  Volume2,
  AudioLines,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import type { Prescription } from "../types";

import {
  synthesizeSpeech,
  getApiError,
} from "../services/api";

import {
  generateNarration,
  type NarrationLanguage,
} from "../services/narration";

interface Props {
  prescription: Prescription;
  preferredLanguage: NarrationLanguage;
  disabled?: boolean;
}

const languages: {
  value: NarrationLanguage;
  label: string;
}[] = [
  { value: "en-IN", label: "English" },
  { value: "hi-IN", label: "Hindi" },
  { value: "mr-IN", label: "Marathi" },
];

export default function PrescriptionReadback({
  prescription,
  preferredLanguage,
  disabled = false,
}: Props) {
  const [language, setLanguage] =
    useState<NarrationLanguage>(preferredLanguage);

  const [audioUrl, setAudioUrl] =
    useState<string | null>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const requestRef =
    useRef<AbortController | null>(null);

  const urlRef = useRef<string | null>(null);

  const audioRef = useRef<HTMLAudioElement>(null);

  const narration = generateNarration(
    prescription,
    language
  );

  const narrationTooLong =
    Array.from(narration).length > 2500;

  function clearAudio() {
    requestRef.current?.abort();
    requestRef.current = null;

    audioRef.current?.pause();

    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }

    setAudioUrl(null);
    setLoading(false);
    setError(null);
  }

  useEffect(() => {
    return () => {
      requestRef.current?.abort();
      audioRef.current?.pause();

      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
      }
    };
  }, []);

  function changeLanguage(
    nextLanguage: NarrationLanguage
  ) {
    if (nextLanguage === language) return;

    clearAudio();
    setLanguage(nextLanguage);
  }

  async function generateAudio() {
    if (
      loading ||
      disabled ||
      narrationTooLong
    ) {
      return;
    }

    clearAudio();

    const controller = new AbortController();

    requestRef.current = controller;

    setLoading(true);

    try {
      const audio = await synthesizeSpeech(
        narration,
        language,
        controller.signal
      );

      if (controller.signal.aborted) return;

      if (!audio.size) {
        throw new Error(
          "The server returned empty audio."
        );
      }

      const url = URL.createObjectURL(audio);

      urlRef.current = url;

      setAudioUrl(url);
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(getApiError(err));
      }
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
        setLoading(false);
      }
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-sm">

      {/* Header */}

      <div className="flex items-center gap-3">

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
          <Volume2 size={24} />
        </div>

        <div>
          <h3 className="font-heading text-lg font-bold text-ink">
            Prescription readback
          </h3>

          <p className="mt-1 text-xs text-muted">
            Listen and verify before confirming.
          </p>
        </div>

      </div>

      {/* Language selection */}

      <div className="mt-5">

        <p className="mb-2 text-xs font-semibold text-muted">
          READBACK LANGUAGE
        </p>

        <div className="grid grid-cols-3 gap-2">

          {languages.map((item) => (
            <button
              key={item.value}
              disabled={disabled}
              onClick={() =>
                changeLanguage(item.value)
              }
              className={`rounded-xl border py-2.5 text-sm font-medium transition-colors ${
                language === item.value
                  ? "border-primary bg-primary-light text-primary"
                  : "border-line bg-white text-muted"
              } disabled:opacity-40`}
            >
              {item.label}
            </button>
          ))}

        </div>

      </div>

      {/* Narration preview */}

      <details
        open
        className="mt-5 rounded-xl border border-line bg-background p-4"
      >

        <summary className="cursor-pointer text-sm font-semibold text-ink">
          Narration preview
        </summary>

        <p className="mt-3 max-h-60 overflow-y-auto whitespace-pre-wrap break-words text-sm leading-relaxed text-muted">
          {narration}
        </p>

      </details>

      {/* Length limit */}

      {narrationTooLong && (
        <div className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
          This narration exceeds the current
          2,500-character audio limit.
          Audio generation is unavailable for
          this draft.
        </div>
      )}

      {/* Audio player */}

      {audioUrl && (
        <div className="mt-5 rounded-xl border border-line bg-background p-3">

          <audio
            ref={audioRef}
            src={audioUrl}
            controls
            preload="metadata"
            className="w-full"
            onError={() =>
              setError(
                "Unable to play generated audio."
              )
            }
          />

          <p className="mt-2 text-center text-xs text-muted">
            Generated prescription audio
          </p>

        </div>
      )}

      {/* Error */}

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle
            size={18}
            className="shrink-0"
          />

          {error}
        </div>
      )}

      {/* Generate button */}

      <button
        disabled={
          loading ||
          disabled ||
          narrationTooLong
        }
        onClick={() => void generateAudio()}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-white disabled:opacity-40"
      >

        {loading ? (
          <LoaderCircle
            size={19}
            className="animate-spin"
          />
        ) : audioUrl ? (
          <RefreshCw size={19} />
        ) : (
          <AudioLines size={19} />
        )}

        {loading
          ? "Generating audio..."
          : audioUrl
            ? "Regenerate audio"
            : "Generate voice readback"}

      </button>

      <p className="mt-3 text-center text-xs leading-relaxed text-muted">
        Verify the spoken medicine names,
        dosages and instructions against
        the prescription.
      </p>

    </section>
  );
}