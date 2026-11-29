import { useState } from "react";

import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Pill,
  UserRound,
  Pencil,
  Plus,
  Trash2,
  ShieldCheck,
  FileText,
  LoaderCircle,
} from "lucide-react";

import type {
  Patient,
  ExtractionResponse,
  Prescription,
} from "../types";

import VoiceCorrection from "../components/VoiceCorrection";
import MedicineEditor from "../components/MedicineEditor";

import {
  validatePrescription,
  getApiError,
} from "../services/api";

interface ReviewPageProps {
  patient: Patient;
  result: ExtractionResponse;
  transcript: string;
  onBack: () => void;
  onUpdate: (result: ExtractionResponse) => void;
}

type Medicine = Prescription["medicines"][number];

function Detail({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  return (
    <div>
      <p className="text-xs font-medium text-muted">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-semibold text-ink">
        {value ?? "Not specified"}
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

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [newMedicine, setNewMedicine] =
    useState<Medicine | null>(null);

  const [updating, setUpdating] = useState(false);
  const [editError, setEditError] = useState("");

  const [correctionMode, setCorrectionMode] =
    useState(false);

  const isEditing =
    editingId !== null || newMedicine !== null;

  const blockingIssues = issues.filter(
    (issue) => issue.severity === "blocking"
  );

  const warnings = issues.filter(
    (issue) => issue.severity === "warning"
  );

  const hasBlockingIssues = blockingIssues.length > 0;

  const languageNames: Record<string, string> = {
    "hi-IN": "Hindi",
    "mr-IN": "Marathi",
    "en-IN": "English",
  };

  async function updateDraft(updated: Prescription) {
    setUpdating(true);
    setEditError("");

    try {
      const validated =
        await validatePrescription(updated);

      onUpdate(validated);
    } catch (err) {
      const message = getApiError(err);

      setEditError(message);

      throw new Error(message);
    } finally {
      setUpdating(false);
    }
  }

  async function saveMedicine(updated: Medicine) {
    await updateDraft({
      ...prescription,

      medicines: prescription.medicines.map(
        (medicine) =>
          medicine.id === updated.id
            ? updated
            : medicine
      ),
    });

    setEditingId(null);
  }

  async function removeMedicine(id: string) {
    if (updating || isEditing || correctionMode) {
      return;
    }

    const confirmed = window.confirm(
      "Remove this medicine from the prescription?"
    );

    if (!confirmed) return;

    try {
      await updateDraft({
        ...prescription,

        medicines: prescription.medicines.filter(
          (medicine) => medicine.id !== id
        ),
      });
    } catch {
      // Error is displayed through editError.
    }
  }

  function startAddingMedicine() {
    setEditError("");

    setNewMedicine({
      id: crypto.randomUUID(),
      name: null,
      strength: null,
      dose: null,
      dose_unit: null,
      route: null,
      frequency: null,
      timings: [],
      food_timing: null,
      days: null,
      instructions: null,
    });
  }

  async function addMedicine(medicine: Medicine) {
    await updateDraft({
      ...prescription,

      medicines: [
        ...prescription.medicines,
        medicine,
      ],
    });

    setNewMedicine(null);
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-12 pt-6">

      {/* Back button */}

      <button
        onClick={onBack}
        disabled={updating || isEditing || correctionMode}
        className="mb-6 flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-primary disabled:opacity-40"
      >
        <ArrowLeft size={18} />
        Back to consultation
      </button>

      {/* Page heading */}

      <div className="mb-6">

        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary">
          <ClipboardList size={14} />
          STEP 03 — REVIEW
        </div>

        <h1 className="font-heading text-3xl font-bold text-ink">
          Review prescription
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-muted">
          Verify the generated prescription and make
          any necessary corrections before confirming.
        </p>

      </div>

      {/* Patient information */}

      <section className="mb-6 rounded-2xl border border-line bg-white p-5 shadow-sm">

        <div className="mb-4 flex items-center gap-3">

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary">
            <UserRound size={22} />
          </div>

          <div>
            <p className="text-xs font-medium text-muted">
              PATIENT
            </p>

            <h2 className="font-heading text-lg font-bold text-ink">
              {patient.name}
            </h2>
          </div>

        </div>

        <div className="grid grid-cols-2 gap-4">

          <Detail
            label="Phone number"
            value={patient.phone}
          />

          <Detail
            label="Preferred language"
            value={
              languageNames[patient.language] ??
              patient.language
            }
          />

        </div>

      </section>

      {/* Validation issues */}

      {issues.length > 0 ? (
        <section
          className={`mb-6 rounded-2xl border p-4 ${
            hasBlockingIssues
              ? "border-red-200 bg-red-50"
              : "border-amber-200 bg-amber-50"
          }`}
        >

          <div
            className={`flex items-center gap-2 font-semibold ${
              hasBlockingIssues
                ? "text-red-700"
                : "text-amber-800"
            }`}
          >
            <AlertTriangle size={20} />

            {hasBlockingIssues
              ? "Prescription needs attention"
              : "Review recommended"}
          </div>

          <div className="mt-3 space-y-2">

            {blockingIssues.map((issue, index) => (
              <div
                key={`blocking-${index}`}
                className="flex items-start gap-2 text-sm text-red-700"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />

                <p>{issue.message}</p>
              </div>
            ))}

            {warnings.map((issue, index) => (
              <div
                key={`warning-${index}`}
                className="flex items-start gap-2 text-sm text-amber-800"
              >
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />

                <p>{issue.message}</p>
              </div>
            ))}

          </div>

        </section>
      ) : (
        <section className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">

          <CheckCircle2
            size={22}
            className="shrink-0 text-emerald-600"
          />

          <div>
            <p className="font-semibold text-emerald-800">
              No missing-field warnings
            </p>

            <p className="mt-1 text-sm text-emerald-700">
              Please verify the clinical accuracy of
              every medicine and instruction.
            </p>
          </div>

        </section>
      )}

      {/* Medicines heading */}

      <div className="mb-4 flex items-center justify-between">

        <h2 className="font-heading text-xl font-bold text-ink">
          Medicines
        </h2>

        <span className="rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary">
          {prescription.medicines.length}{" "}
          {prescription.medicines.length === 1
            ? "medicine"
            : "medicines"}
        </span>

      </div>

      {/* Medicines list */}

      <div className="space-y-4">

        {prescription.medicines.length === 0 &&
          !newMedicine && (
            <div className="rounded-2xl border border-dashed border-line bg-white p-6 text-center">

              <Pill
                size={30}
                className="mx-auto mb-3 text-muted"
              />

              <p className="font-semibold text-ink">
                No medicines in this draft
              </p>

              <p className="mt-1 text-sm text-muted">
                Add a medicine if clinically required.
              </p>

            </div>
          )}

        {prescription.medicines.map(
          (medicine, index) =>
            editingId === medicine.id ? (
              <MedicineEditor
                key={medicine.id}
                medicine={medicine}
                onSave={saveMedicine}
                onCancel={() => {
                  setEditingId(null);
                  setEditError("");
                }}
              />
            ) : (
              <section
                key={medicine.id}
                className="rounded-2xl border border-line bg-white p-5 shadow-sm"
              >

                {/* Medicine card header */}

                <div className="mb-4 flex items-center justify-between">

                  <div className="flex items-center gap-2 text-sm font-semibold text-primary">

                    <Pill size={18} />

                    Medicine{" "}
                    {String(index + 1).padStart(2, "0")}

                  </div>

                  <div className="flex items-center gap-2">

                    <button
                      title="Edit medicine"
                      aria-label="Edit medicine"
                      disabled={
                        isEditing ||
                        updating ||
                        correctionMode
                      }
                      onClick={() => {
                        setEditError("");
                        setEditingId(medicine.id);
                      }}
                      className="rounded-lg bg-primary-light p-2.5 text-primary transition-opacity hover:opacity-80 disabled:opacity-40"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      title="Remove medicine"
                      aria-label="Remove medicine"
                      disabled={
                        isEditing ||
                        updating ||
                        correctionMode
                      }
                      onClick={() =>
                        void removeMedicine(medicine.id)
                      }
                      className="rounded-lg bg-red-50 p-2.5 text-red-600 transition-opacity hover:opacity-80 disabled:opacity-40"
                    >
                      <Trash2 size={16} />
                    </button>

                  </div>

                </div>

                {/* Medicine name */}

                <h3 className="font-heading text-xl font-bold text-ink">
                  {medicine.name ?? "Unknown medicine"}
                </h3>

                <p className="mt-1 text-sm font-medium text-muted">
                  {medicine.strength ??
                    "Strength not specified"}
                </p>

                <div className="my-4 border-t border-line" />

                {/* Medicine details */}

                <div className="grid grid-cols-2 gap-x-4 gap-y-5">

                  <Detail
                    label="Dosage"
                    value={
                      medicine.dose
                        ? [
                            medicine.dose,
                            medicine.dose_unit,
                          ]
                            .filter(Boolean)
                            .join(" ")
                        : null
                    }
                  />

                  <Detail
                    label="Frequency"
                    value={medicine.frequency}
                  />

                  <Detail
                    label="Duration"
                    value={
                      medicine.days !== null &&
                      medicine.days !== undefined
                        ? `${medicine.days} days`
                        : null
                    }
                  />

                  <Detail
                    label="Route"
                    value={medicine.route}
                  />

                  <Detail
                    label="Timings"
                    value={
                      medicine.timings.length > 0
                        ? medicine.timings.join(", ")
                        : null
                    }
                  />

                  <Detail
                    label="Food timing"
                    value={medicine.food_timing}
                  />

                </div>

                {/* Additional instructions */}

                {medicine.instructions && (
                  <div className="mt-5 rounded-xl bg-background p-3">

                    <p className="text-xs font-semibold text-muted">
                      ADDITIONAL INSTRUCTIONS
                    </p>

                    <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                      {medicine.instructions}
                    </p>

                  </div>
                )}

              </section>
            )
        )}

        {/* Add medicine */}

        {newMedicine ? (
          <MedicineEditor
            key={newMedicine.id}
            medicine={newMedicine}
            onSave={addMedicine}
            onCancel={() => {
              setNewMedicine(null);
              setEditError("");
            }}
          />
        ) : (
          <button
            disabled={
              isEditing ||
              updating ||
              correctionMode
            }
            onClick={startAddingMedicine}
            className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line py-4 text-sm font-semibold text-primary transition-colors hover:border-primary disabled:opacity-40"
          >
            <Plus size={19} />
            Add medicine
          </button>
        )}

        {/* Update status */}

        {updating && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 py-2 text-sm text-primary"
          >
            <LoaderCircle
              size={17}
              className="animate-spin"
            />

            Validating prescription...
          </div>
        )}

        {editError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {editError}
          </div>
        )}

      </div>

      {/* General advice */}

      <section className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-sm">

        <div className="mb-4 flex items-center gap-2">

          <ClipboardList
            size={20}
            className="text-primary"
          />

          <h2 className="font-heading text-lg font-bold text-ink">
            General advice
          </h2>

        </div>

        {prescription.advice.length > 0 ? (
          <ul className="space-y-3">

            {prescription.advice.map((advice, index) => (
              <li
                key={index}
                className="flex items-start gap-3 text-sm leading-relaxed text-ink"
              >

                <CheckCircle2
                  size={17}
                  className="mt-0.5 shrink-0 text-primary"
                />

                <span>{advice}</span>

              </li>
            ))}

          </ul>
        ) : (
          <p className="text-sm text-muted">
            No additional advice specified.
          </p>
        )}

      </section>

      {/* Follow-up */}

      <section className="mt-4 rounded-2xl border border-line bg-white p-5 shadow-sm">

        <h2 className="font-heading text-lg font-bold text-ink">
          Follow-up
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-muted">
          {prescription.follow_up ??
            "No follow-up instructions specified."}
        </p>

      </section>

      {/* Typed AI corrections */}

      {!isEditing && !updating && (
        <div className="mt-6">

          {!correctionMode ? (
            <button
              onClick={() => setCorrectionMode(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-primary bg-primary-light py-3.5 text-sm font-semibold text-primary"
            >
              <Pencil size={17} />
              Correct using AI
            </button>
          ) : (
            <>
              <VoiceCorrection
                key={JSON.stringify(prescription)}
                result={result}
                onUpdate={(updated) => {
                  onUpdate(updated);
                  setCorrectionMode(false);
                }}
              />

              <button
                onClick={() => setCorrectionMode(false)}
                className="mt-3 w-full rounded-xl border border-line bg-white py-3 text-sm font-medium text-muted"
              >
                Close AI correction
              </button>
            </>
          )}

        </div>
      )}

      {/* Original consultation transcript */}

      <details className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-sm">

        <summary className="cursor-pointer font-semibold text-ink">
          <span className="ml-1 inline-flex items-center gap-2">

            <FileText
              size={18}
              className="text-primary"
            />

            Original consultation transcript

          </span>
        </summary>

        <div className="mt-4 rounded-xl bg-background p-4">

          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-muted">
            {transcript ||
              "No consultation transcript available."}
          </p>

        </div>

      </details>

      {/* Doctor verification */}

      <section className="mt-6 rounded-2xl border border-primary/20 bg-primary-light p-5">

        <div className="flex items-start gap-3">

          <ShieldCheck
            size={24}
            className="shrink-0 text-primary"
          />

          <div>

            <h3 className="font-heading font-bold text-ink">
              Doctor verification required
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-muted">
              This prescription was generated with AI
              assistance. Verify all medicine names,
              strengths, dosages, durations and
              instructions before approving it.
            </p>

          </div>

        </div>

      </section>

      {/* Confirmation — next milestone */}

      <div className="mt-6">

        {hasBlockingIssues && (
          <p className="mb-3 text-center text-sm font-medium text-red-600">
            Resolve all {blockingIssues.length} required
            validation issues before confirming.
          </p>
        )}

        <button
          disabled
          className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-primary py-4 font-semibold text-white opacity-50"
        >
          <CheckCircle2 size={20} />
          Confirm prescription
        </button>

        <p className="mt-3 text-center text-xs text-muted">
          Prescription confirmation will be enabled
          in the next milestone.
        </p>

      </div>

    </main>
  );
}