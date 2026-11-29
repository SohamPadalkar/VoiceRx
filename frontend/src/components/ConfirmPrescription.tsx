import { useRef, useState } from "react";

import {
  ShieldCheck,
  CheckCircle2,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import type {
  Patient,
  Prescription,
  ConfirmedPrescription,
} from "../types";

import {
  confirmPrescription,
  getApiError,
} from "../services/api";

import {
  generateNarration,
} from "../services/narration";

interface Props {
  patient: Patient;
  prescription: Prescription;
  hasBlockingIssues: boolean;
  onConfirmed: (
    result: ConfirmedPrescription
  ) => void;
}

export default function ConfirmPrescription({
  patient,
  prescription,
  hasBlockingIssues,
  onConfirmed,
}: Props) {
  const [verified, setVerified] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const requestInProgress = useRef(false);

  const narration = generateNarration(
    prescription,
    patient.language
  );

  async function handleConfirm() {
    if (
      !verified ||
      hasBlockingIssues ||
      requestInProgress.current
    ) {
      return;
    }

    requestInProgress.current = true;

    setLoading(true);
    setError("");

    try {
      const confirmed = await confirmPrescription(
        patient,
        prescription,
        verified,
        generateNarration(prescription, patient.language),
      );

      onConfirmed(confirmed);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      requestInProgress.current = false;
      setLoading(false);
    }
  }

  return (
    <section className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-sm">

      <div className="flex items-center gap-3">

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
          <ShieldCheck size={24} />
        </div>

        <div>
          <h3 className="font-heading text-lg font-bold text-ink">
            Doctor verification
          </h3>

          <p className="mt-1 text-sm text-muted">
            Review and finalize the prescription.
          </p>
        </div>

      </div>

      {/* Patient narration preview */}

      <details className="mt-5 rounded-xl border border-line bg-background p-4">

        <summary className="cursor-pointer text-sm font-semibold text-ink">
          Patient voice message preview
        </summary>

        <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted">
          {narration}
        </p>

        <p className="mt-3 text-xs text-muted">
          Audio will be generated separately
          after confirmation. Some instructions
          may contain mixed languages.
        </p>

      </details>

      {/* Doctor approval */}

      <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-line p-4">

        <input
          type="checkbox"
          checked={verified}
          disabled={
            loading || hasBlockingIssues
          }
          onChange={(event) =>
            setVerified(event.target.checked)
          }
          className="mt-1 h-4 w-4 shrink-0 accent-teal-600"
        />

        <span className="text-sm leading-relaxed text-ink">
          I have verified all medicine names,
          strengths, dosages, durations,
          patient instructions and the
          narration preview.
        </span>

      </label>

      {hasBlockingIssues && (
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">

          <AlertCircle
            size={18}
            className="shrink-0"
          />

          Resolve all required validation
          issues before confirming.

        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <button
        disabled={
          !verified ||
          loading ||
          hasBlockingIssues
        }
        onClick={() => void handleConfirm()}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
      >

        {loading ? (
          <LoaderCircle
            size={20}
            className="animate-spin"
          />
        ) : (
          <CheckCircle2 size={20} />
        )}

        {loading
          ? "Confirming prescription..."
          : "Confirm prescription"}

      </button>

      <p className="mt-3 text-center text-xs text-muted">
        Confirmation records your approval
        of this prescription.
      </p>

    </section>
  );
}