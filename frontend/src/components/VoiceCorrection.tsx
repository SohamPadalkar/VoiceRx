import { useState } from "react";

import {
  Pencil,
  LoaderCircle,
  WandSparkles,
  AlertCircle,
  Check,
  X,
  ArrowRight,
} from "lucide-react";

import {
  correctPrescription,
  getApiError,
} from "../services/api";

import {
  getPrescriptionChanges,
} from "../services/changes";

import type {
  ExtractionResponse,
  CorrectionResponse,
} from "../types";

interface Props {
  result: ExtractionResponse;
  onUpdate: (result: ExtractionResponse) => void;
}

export default function VoiceCorrection({
  result,
  onUpdate,
}: Props) {
  const [command, setCommand] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [proposal, setProposal] =
    useState<CorrectionResponse | null>(null);

  const changes = proposal
    ? getPrescriptionChanges(
        result.prescription,
        proposal.prescription
      )
    : [];

  async function generateCorrection() {
    if (!command.trim() || busy) return;

    setBusy(true);
    setError(null);
    setProposal(null);
    setStatus("Preparing correction...");

    try {
      const response = await correctPrescription(
        result.prescription,
        command
      );

      if (!response.applied) {
        setStatus(
          response.clarification ||
          response.summary ||
          "No changes applied."
        );

        return;
      }

      setProposal(response);
      setStatus("Review the proposed changes.");
    } catch (err) {
      setError(getApiError(err));
      setStatus("");
    } finally {
      setBusy(false);
    }
  }

  function applyCorrection() {
    if (!proposal || changes.length === 0) return;

    onUpdate({
      prescription: proposal.prescription,
      issues: proposal.issues,
      requires_review: true,
    });

    setProposal(null);
    setCommand("");
    setStatus(
      "Correction applied. Review the updated prescription."
    );
  }

  return (
    <section className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-sm">

      <div className="flex items-center gap-2">
        <Pencil size={20} className="text-primary" />

        <h3 className="font-heading text-lg font-bold">
          Correct prescription
        </h3>
      </div>

      <p className="mt-2 text-sm text-muted">
        Describe what you want to change in Hindi,
        Marathi or English.
      </p>

      <div className="mt-5">

        <label className="mb-2 block text-sm font-semibold">
          Correction instructions
        </label>

        <textarea
          value={command}
          disabled={busy || !!proposal}
          onChange={(event) => {
            setCommand(event.target.value);
            setStatus("");
            setError(null);
          }}
          placeholder="e.g. Change the duration of Paracetamol to five days..."
          rows={3}
          className="w-full resize-none rounded-xl border border-line bg-background p-3 text-sm outline-none focus:border-primary"
        />

      </div>

      <button
        disabled={
          busy ||
          !command.trim() ||
          !!proposal
        }
        onClick={generateCorrection}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 font-semibold text-white disabled:opacity-40"
      >
        {busy ? (
          <LoaderCircle
            size={18}
            className="animate-spin"
          />
        ) : (
          <WandSparkles size={18} />
        )}

        {busy ? "Processing..." : "Preview correction"}
      </button>

      {status && (
        <p
          role="status"
          className="mt-3 text-sm text-primary"
        >
          {status}
        </p>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="shrink-0" />
          {error}
        </div>
      )}

      {proposal && (
        <div className="mt-5 rounded-xl border border-line bg-background p-4">

          <h4 className="mb-3 font-bold">
            Proposed changes
          </h4>

          {changes.length === 0 && (
            <p className="text-sm text-muted">
              No actual changes detected.
            </p>
          )}

          <div className="space-y-4">

            {changes.map((change, index) => (
              <div
                key={index}
                className="rounded-lg border border-line bg-white p-3"
              >
                <p className="mb-2 text-xs font-semibold capitalize">
                  {change.label}
                </p>

                <div className="flex flex-wrap items-center gap-2 text-sm">

                  <span className="break-all text-red-600 line-through">
                    {change.before}
                  </span>

                  <ArrowRight
                    size={16}
                    className="shrink-0 text-muted"
                  />

                  <span className="break-all font-semibold text-emerald-700">
                    {change.after}
                  </span>

                </div>
              </div>
            ))}

          </div>

          {proposal.issues.length > 0 && (
            <div className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
              {proposal.issues.map((issue, index) => (
                <p key={index}>
                  {issue.severity === "blocking"
                    ? "Required: "
                    : "Warning: "}
                  {issue.message}
                </p>
              ))}
            </div>
          )}

          <p className="mt-4 text-xs text-muted">
            Verify every proposed change before applying it.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">

            <button
              onClick={() => {
                setProposal(null);
                setStatus("Correction discarded.");
              }}
              className="flex items-center justify-center gap-2 rounded-xl border border-line bg-white py-3 text-sm font-semibold"
            >
              <X size={17} />
              Discard
            </button>

            <button
              disabled={changes.length === 0}
              onClick={applyCorrection}
              className="flex items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-white disabled:opacity-40"
            >
              <Check size={17} />
              Apply changes
            </button>

          </div>

        </div>
      )}

    </section>
  );
}