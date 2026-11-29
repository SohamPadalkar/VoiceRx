import { useState } from "react";

import {
  FileText,
  ChevronDown,
  ChevronUp,
  Pill,
  ClipboardList,
  CalendarClock,
} from "lucide-react";

import PrescriptionActions from "./PrescriptionActions";

import type { ConfirmedPrescription } from "../types";

import DoctorContactCard from "./DoctorContactCard";

import PatientAudioPlayer from "./PatientAudioPlayer";

interface PatientPrescriptionCardProps {
  confirmed: ConfirmedPrescription;
}

const languageNames = {
  "en-IN": "English",
  "hi-IN": "हिन्दी",
  "mr-IN": "मराठी",
};

export default function PatientPrescriptionCard({
  confirmed,
}: PatientPrescriptionCardProps) {
  const [expanded, setExpanded] = useState(false);

  const prescription = confirmed.prescription;

  const date = new Date(
    confirmed.confirmed_at,
  ).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

  return (
    <article className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">

      {/* Prescription summary */}

      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-4 p-5 text-left transition hover:bg-background"
      >
        <div className="rounded-xl bg-primary-light p-3 text-primary">
          <FileText size={25} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="font-heading font-bold text-ink">
            {confirmed.doctor?.full_name || "Consultation"}
          </h3>

          {confirmed.doctor && (
            <p className="mt-1 text-xs text-muted">
              {confirmed.doctor.clinic_name}
            </p>
          )}

          <p className="mt-1 text-sm text-muted">
            {date}
          </p>

          <p className="mt-1 text-xs text-muted">
            {prescription.medicines.length} medicines
            {" · "}
            {languageNames[confirmed.patient.language]}
          </p>
        </div>

        {expanded ? (
          <ChevronUp size={20} className="text-muted" />
        ) : (
          <ChevronDown size={20} className="text-muted" />
        )}
      </button>

      {/* Expanded prescription */}

      {expanded && (
        <div className="space-y-6 border-t border-line p-5">


          <PatientAudioPlayer
            key={confirmed.prescription_id}
            confirmed={confirmed}
          />

          {/* Medicines */}

          <section>
            <h4 className="mb-3 flex items-center gap-2 font-semibold text-ink">
              <Pill size={18} className="text-primary" />
              Prescribed medicines
            </h4>

            {prescription.medicines.length === 0 && (
              <p className="rounded-xl bg-background p-4 text-sm text-muted">
                No medicines prescribed in this consultation.
              </p>
            )}

            <div className="space-y-3">
              {prescription.medicines.map((medicine) => {
                const details = [
                  {
                    label: "Dose",
                    value: [
                      medicine.dose,
                      medicine.dose_unit,
                    ].filter(Boolean).join(" "),
                  },
                  {
                    label: "Frequency",
                    value: medicine.frequency,
                  },
                  {
                    label: "Route",
                    value: medicine.route,
                  },
                  {
                    label: "Timings",
                    value: medicine.timings.join(", "),
                  },
                  {
                    label: "Food instructions",
                    value: medicine.food_timing,
                  },
                  {
                    label: "Duration",
                    value: medicine.days != null
                      ? `${medicine.days} days`
                      : null,
                  },
                ].filter((item) => Boolean(item.value));

                return (
                  <div
                    key={medicine.id}
                    className="rounded-xl border border-line bg-background p-4"
                  >
                    <div className="mb-4 flex items-center gap-3">
                      <div className="rounded-lg bg-white p-2 text-primary">
                        <Pill size={20} />
                      </div>

                      <div>
                        <h5 className="font-bold text-ink">
                          {medicine.name || "Medicine"}
                        </h5>

                        {medicine.strength && (
                          <p className="text-sm text-muted">
                            {medicine.strength}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {details.map((item) => (
                        <div key={item.label}>
                          <p className="text-xs text-muted">
                            {item.label}
                          </p>

                          <p className="mt-1 break-words text-sm font-medium text-ink">
                            {item.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    {medicine.instructions && (
                      <div className="mt-4 rounded-lg bg-white p-3">
                        <p className="text-xs font-semibold text-muted">
                          Additional instructions
                        </p>

                        <p className="mt-1 text-sm text-ink">
                          {medicine.instructions}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Doctor advice */}

          {prescription.advice.length > 0 && (
            <section>
              <h4 className="mb-3 flex items-center gap-2 font-semibold text-ink">
                <ClipboardList
                  size={18}
                  className="text-primary"
                />
                Doctor's advice
              </h4>

              <ul className="space-y-2 rounded-xl bg-background p-4">
                {prescription.advice.map((advice, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 text-sm text-ink"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    {advice}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Follow-up */}

          {prescription.follow_up && (
            <section className="rounded-xl border border-primary/20 bg-primary-light p-4">
              <h4 className="flex items-center gap-2 font-semibold text-primary-dark">
                <CalendarClock size={18} />
                Follow-up
              </h4>

              <p className="mt-2 text-sm text-ink">
                {prescription.follow_up}
              </p>
            </section>
          )}

          {/* PDF actions */}

          <PrescriptionActions
            prescriptionId={confirmed.prescription_id}
          />

          <DoctorContactCard doctor={confirmed.doctor} />

          {/* Prescription reference */}

          <div className="border-t border-line pt-4">
            <p className="text-xs text-muted">
              Prescription reference
            </p>

            <p className="mt-1 break-all font-mono text-xs text-muted">
              {confirmed.prescription_id}
            </p>
          </div>

        </div>
      )}

    </article>
  );
}