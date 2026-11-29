import { useState } from "react";
import { Check, X, Pencil } from "lucide-react";

import type { Prescription } from "../types";

type Medicine = Prescription["medicines"][number];

interface Props {
  medicine: Medicine;
  onSave: (medicine: Medicine) => Promise<void>;
  onCancel: () => void;
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-muted">
        {label}
      </span>

      <input
        type={type}
        min={type === "number" ? 1 : undefined}
        value={value}
        placeholder={placeholder}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="w-full rounded-xl border border-line bg-background p-3 text-sm outline-none focus:border-primary"
      />
    </label>
  );
}

export default function MedicineEditor({
  medicine,
  onSave,
  onCancel,
}: Props) {
  const [draft, setDraft] = useState({
    name: medicine.name ?? "",
    strength: medicine.strength ?? "",
    dose: medicine.dose ?? "",
    dose_unit: medicine.dose_unit ?? "",
    route: medicine.route ?? "",
    frequency: medicine.frequency ?? "",
    timings: medicine.timings.join(", "),
    food_timing: medicine.food_timing ?? "",
    days: medicine.days?.toString() ?? "",
    instructions: medicine.instructions ?? "",
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function update(
    field: keyof typeof draft,
    value: string
  ) {
    setDraft((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  }

  function nullable(value: string) {
    return value.trim() || null;
  }

  async function save() {
    if (saving) return;

    const days = draft.days.trim()
      ? Number(draft.days)
      : null;

    if (
      days !== null &&
      (!Number.isInteger(days) || days < 1)
    ) {
      setError(
        "Duration must be a positive whole number."
      );
      return;
    }

    setSaving(true);
    setError("");

    try {
      await onSave({
        ...medicine,
        name: nullable(draft.name),
        strength: nullable(draft.strength),
        dose: nullable(draft.dose),
        dose_unit: nullable(draft.dose_unit),
        route: nullable(draft.route),
        frequency: nullable(draft.frequency),
        timings: draft.timings
          .split(",")
          .map((timing) => timing.trim())
          .filter(Boolean),
        food_timing: nullable(draft.food_timing),
        days,
        instructions: nullable(draft.instructions),
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save changes."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-2xl border-2 border-primary bg-white p-5 shadow-sm">

      <div className="mb-5 flex items-center gap-2 font-bold text-primary">
        <Pencil size={18} />
        Edit medicine
      </div>

      <fieldset disabled={saving} className="space-y-4">

        <Field
          label="Medicine name"
          value={draft.name}
          onChange={(value) => update("name", value)}
        />

        <div className="grid grid-cols-2 gap-3">

          <Field
            label="Strength"
            value={draft.strength}
            onChange={(value) => update("strength", value)}
          />

          <Field
            label="Dose"
            value={draft.dose}
            onChange={(value) => update("dose", value)}
          />

          <Field
            label="Dose unit"
            value={draft.dose_unit}
            onChange={(value) => update("dose_unit", value)}
          />

          <Field
            label="Frequency"
            value={draft.frequency}
            onChange={(value) => update("frequency", value)}
          />

          <Field
            label="Duration (days)"
            type="number"
            value={draft.days}
            onChange={(value) => update("days", value)}
          />

          <Field
            label="Route"
            value={draft.route}
            onChange={(value) => update("route", value)}
          />

        </div>

        <Field
          label="Timings (comma separated)"
          value={draft.timings}
          onChange={(value) => update("timings", value)}
        />

        <Field
          label="Food timing"
          value={draft.food_timing}
          onChange={(value) => update("food_timing", value)}
        />

        <label className="block">

          <span className="mb-1.5 block text-xs font-semibold text-muted">
            Additional instructions
          </span>

          <textarea
            rows={3}
            value={draft.instructions}
            onChange={(event) =>
              update("instructions", event.target.value)
            }
            className="w-full resize-none rounded-xl border border-line bg-background p-3 text-sm outline-none focus:border-primary"
          />

        </label>

      </fieldset>

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mt-5 grid grid-cols-2 gap-3">

        <button
          disabled={saving}
          onClick={onCancel}
          className="flex items-center justify-center gap-2 rounded-xl border border-line py-3 text-sm font-semibold disabled:opacity-40"
        >
          <X size={17} />
          Cancel
        </button>

        <button
          disabled={saving}
          onClick={save}
          className="flex items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-white disabled:opacity-40"
        >
          <Check size={17} />
          {saving ? "Saving..." : "Save changes"}
        </button>

      </div>

    </section>
  );
}