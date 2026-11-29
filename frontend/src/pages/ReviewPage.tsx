import {
  ArrowLeft,
  Pill,
  UserRound,
  AlertTriangle,
  ClipboardList,
  FileText,
  ShieldCheck,
} from "lucide-react";

import VoiceCorrection from "../components/VoiceCorrection";

import type {
  Patient,
  ExtractionResponse,
} from "../types";

interface ReviewPageProps {
  patient: Patient;
  result: ExtractionResponse;
  transcript: string;
  onBack: () => void;
  onUpdate: (result: ExtractionResponse) => void;
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string | number | null;
}) {
  const missing = value === null || value === "";

  return (
    <div className="rounded-xl bg-background p-3">
      <p className="mb-1 text-xs text-muted">
        {label}
      </p>

      <p
        className={`text-sm font-semibold ${
          missing ? "text-amber-600" : "text-ink"
        }`}
      >
        {missing ? "Not specified" : value}
      </p>
    </div>
  );
}

export default function ReviewPage({
  patient,
  result,
  transcript,
  onBack,
  onUpdate,
}: ReviewPageProps) {
  const { prescription, issues } = result;

  const blockingIssues = issues.filter(
    (issue) => issue.severity === "blocking"
  );

  return (
    <main className="mx-auto max-w-2xl px-5 py-8">

      {/* Navigation */}

      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-muted"
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
          Awaiting review
        </span>
      </div>

      {/* Heading */}

      <h2 className="font-heading text-3xl font-extrabold tracking-tight">
        Review prescription
      </h2>

      <p className="mt-2 text-sm text-muted">
        Verify every medicine and instruction before
        confirming the prescription.
      </p>

      {/* Patient */}

      <div className="my-6 flex items-center gap-4 rounded-2xl border border-line bg-white p-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-primary">
          <UserRound size={22} />
        </div>

        <div>
          <h3 className="font-bold">
            {patient.name}
          </h3>

          <p className="text-xs text-muted">
            +91 {patient.phone}
          </p>
        </div>
      </div>

      {/* Validation issues */}

      {issues.length > 0 && (
        <section className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">

          <div className="mb-3 flex items-center gap-2 font-semibold text-amber-800">
            <AlertTriangle size={20} />

            {blockingIssues.length > 0
              ? "Clarification required"
              : "Review warnings"}
          </div>

          <div className="space-y-2">
            {issues.map((issue, index) => (
              <div
                key={index}
                className="text-sm text-amber-900"
              >
                <span className="font-semibold">
                  {issue.severity === "blocking"
                    ? "Required: "
                    : "Warning: "}
                </span>

                {issue.message}
              </div>
            ))}
          </div>

        </section>
      )}

      {/* Medicines */}

      <div className="space-y-4">

        {prescription.medicines.length === 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            No medicines were extracted. Verify the
            original consultation instructions.
          </div>
        )}

        {prescription.medicines.map((medicine, index) => (
          <section
            key={`${medicine.id}-${index}`}
            className="rounded-2xl border border-line bg-white p-5 shadow-sm"
          >

            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-primary">
              <Pill size={18} />

              Medicine {String(index + 1).padStart(2, "0")}
            </div>

            <h3 className="mb-4 font-heading text-xl font-extrabold">
              {medicine.name || "Unknown medicine"}{" "}
              {medicine.strength || ""}
            </h3>

            <div className="grid grid-cols-2 gap-3">

              <Detail
                label="Dosage"
                value={
                  medicine.dose && medicine.dose_unit
                    ? `${medicine.dose} ${medicine.dose_unit}`
                    : null
                }
              />

              <Detail
                label="Frequency"
                value={medicine.frequency}
              />

              <Detail
                label="Timings"
                value={medicine.timings.join(", ") || null}
              />

              <Detail
                label="Duration"
                value={
                  medicine.days !== null
                    ? `${medicine.days} days`
                    : null
                }
              />

              <Detail
                label="Food timing"
                value={medicine.food_timing}
              />

              <Detail
                label="Route"
                value={medicine.route}
              />

            </div>

            {medicine.instructions && (
              <div className="mt-4 rounded-xl bg-teal-50 p-3 text-sm text-primary-dark">
                {medicine.instructions}
              </div>
            )}

          </section>
        ))}

      </div>

      {/* Additional advice */}

      {prescription.advice.length > 0 && (
        <section className="mt-5 rounded-2xl border border-line bg-white p-5">

          <div className="mb-4 flex items-center gap-2 font-bold">
            <ClipboardList
              size={19}
              className="text-primary"
            />

            Additional advice
          </div>

          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
            {prescription.advice.map((advice, index) => (
              <li key={index}>
                {advice}
              </li>
            ))}
          </ul>

        </section>
      )}

      {/* Follow-up */}

      {prescription.follow_up && (
        <section className="mt-5 rounded-2xl border border-line bg-white p-5">

          <h3 className="mb-2 font-bold">
            Follow-up
          </h3>

          <p className="text-sm">
            {prescription.follow_up}
          </p>

        </section>
      )}

      {/* Original transcript */}

      <details className="mt-5 rounded-2xl border border-line bg-white p-5">

        <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
          <FileText
            size={17}
            className="text-primary"
          />

          View original transcript
        </summary>

        <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-muted">
          {transcript}
        </p>

      </details>

      {/* Voice correction */}

      <VoiceCorrection
        result={result}
        onUpdate={onUpdate}
      />

      {/* Doctor verification */}

      <div className="mt-6 rounded-xl border border-line bg-white p-4">

        <div className="flex items-center gap-2 text-sm font-semibold">
          <ShieldCheck
            size={19}
            className="text-primary"
          />

          Doctor verification required
        </div>

        <p className="mt-2 text-xs leading-relaxed text-muted">
          This is an unconfirmed AI-generated draft.
          Verify all medicines, dosages, timings and
          instructions. Use voice correction to resolve
          any inaccuracies before confirmation.
        </p>

        {blockingIssues.length > 0 && (
          <div className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
            <AlertTriangle
              size={16}
              className="shrink-0"
            />

            Resolve all {blockingIssues.length} required
            clarification(s) before confirming.
          </div>
        )}

      </div>

      {/* Confirmation placeholder */}

      <button
        disabled
        className="mt-4 w-full cursor-not-allowed rounded-xl bg-primary py-4 font-semibold text-white opacity-40"
      >
        Confirm prescription
      </button>

      <p className="mt-2 text-center text-xs text-muted">
        Prescription confirmation will be enabled
        in the next milestone.
      </p>

    </main>
  );
}