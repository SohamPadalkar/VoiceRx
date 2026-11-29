import { useEffect, useState } from "react";

import {
  FlaskConical,
  FileText,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

import {
  getDemoCases,
  type DemoCase,
} from "../services/demo";

interface DemoConsultationsProps {
  onSelect: (transcript: string) => void;
  disabled?: boolean;
}

const languageNames = {
  "en-IN": "English",
  "hi-IN": "हिन्दी",
  "mr-IN": "मराठी",
};

export default function DemoConsultations({
  onSelect,
  disabled = false,
}: DemoConsultationsProps) {

  const [cases, setCases] = useState<DemoCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<DemoCase | null>(
    null,
  );

  useEffect(() => {
    let active = true;

    getDemoCases()
      .then((data) => {
        if (active) setCases(data);
      })
      .catch(() => {
        if (active) {
          setError("Unable to load sample consultations.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">

      <div className="flex items-center gap-3">
        <FlaskConical
          size={24}
          className="text-amber-700"
        />

        <div>
          <h2 className="font-heading font-bold text-amber-900">
            Demo consultation
          </h2>

          <p className="text-xs text-amber-700">
            No API keys required
          </p>
        </div>
      </div>

      <p className="mt-3 text-sm text-amber-800">
        Choose a fictional consultation to explore the
        prescription workflow. Transcription and AI
        extraction are simulated in demo mode.
      </p>

      {loading && (
        <div className="flex justify-center p-6">
          <LoaderCircle className="animate-spin" />
        </div>
      )}

      {error && (
        <p className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mt-5 space-y-3">

        {cases.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={disabled}
            onClick={() => setSelected(item)}
            className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition ${
              selected?.id === item.id
                ? "border-primary bg-primary-light"
                : "border-line bg-white"
            }`}
          >
            <FileText
              size={22}
              className="shrink-0 text-primary"
            />

            <div className="flex-1">
              <p className="font-semibold text-ink">
                {item.title}
              </p>

              <p className="text-xs text-muted">
                {languageNames[item.language]}
              </p>
            </div>

            <ArrowRight
              size={18}
              className="text-muted"
            />
          </button>
        ))}

      </div>

      {selected && (
        <div className="mt-5 rounded-xl border border-line bg-white p-4">

          <p className="mb-2 text-xs font-semibold uppercase text-muted">
            Sample transcript
          </p>

          <p className="text-sm leading-relaxed text-ink">
            {selected.transcript}
          </p>

          <button
            type="button"
            disabled={disabled}
            onClick={() => onSelect(selected.transcript)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-white disabled:opacity-60"
          >
            {disabled
              ? "Processing..."
              : "Generate sample prescription"}

            <ArrowRight size={18} />
          </button>

        </div>
      )}

    </section>
  );
}