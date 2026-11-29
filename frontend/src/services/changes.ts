import type { Prescription } from "../types";

export interface PrescriptionChange {
  label: string;
  before: string;
  after: string;
}

function display(value: unknown): string {
  if (value === null || value === undefined) {
    return "Not specified";
  }

  if (Array.isArray(value)) {
    return value.join(", ") || "Not specified";
  }

  return String(value);
}

export function getPrescriptionChanges(
  before: Prescription,
  after: Prescription
): PrescriptionChange[] {
  const changes: PrescriptionChange[] = [];

  const oldMedicines = new Map(
    before.medicines.map((medicine) => [
      medicine.id,
      medicine,
    ])
  );

  const newMedicines = new Map(
    after.medicines.map((medicine) => [
      medicine.id,
      medicine,
    ])
  );

  for (const medicine of before.medicines) {
    const updated = newMedicines.get(medicine.id);

    if (!updated) {
      changes.push({
        label: "Medicine removed",
        before: JSON.stringify(medicine),
        after: "Removed",
      });

      continue;
    }

    const fields = [
      "name",
      "strength",
      "dose",
      "dose_unit",
      "route",
      "frequency",
      "timings",
      "food_timing",
      "days",
      "instructions",
    ] as const;

    for (const field of fields) {
      if (
        JSON.stringify(medicine[field]) !==
        JSON.stringify(updated[field])
      ) {
        changes.push({
          label: `${medicine.name || "Medicine"} — ${
            field.replaceAll("_", " ")
          }`,
          before: display(medicine[field]),
          after: display(updated[field]),
        });
      }
    }
  }

  for (const medicine of after.medicines) {
    if (!oldMedicines.has(medicine.id)) {
      changes.push({
        label: "Medicine added",
        before: "Not present",
        after: JSON.stringify(medicine),
      });
    }
  }

  for (const field of ["advice", "follow_up"] as const) {
    if (
      JSON.stringify(before[field]) !==
      JSON.stringify(after[field])
    ) {
      changes.push({
        label: field.replaceAll("_", " "),
        before: display(before[field]),
        after: display(after[field]),
      });
    }
  }

  return changes;
}