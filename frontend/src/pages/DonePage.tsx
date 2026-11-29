import {
  CheckCircle2,
  FileText,
  MessageCircle,
  Plus,
  Clock,
} from "lucide-react";

import type {
  ConfirmedPrescription,
} from "../types";

interface Props {
  confirmed: ConfirmedPrescription;
  onNewConsultation: () => void;
}

const languageNames: Record<string, string> = {
  "hi-IN": "Hindi",
  "mr-IN": "Marathi",
  "en-IN": "English",
};

export default function DonePage({
  confirmed,
  onNewConsultation,
}: Props) {
  const {
    patient,
    prescription,
    prescription_id,
    confirmed_at,
  } = confirmed;

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-12 pt-8">

      {/* Success heading */}

      <div className="mb-8 text-center">

        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-primary-light text-primary">

          <CheckCircle2 size={42} />

        </div>

        <h1 className="font-heading text-3xl font-bold text-ink">
          Prescription confirmed!
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-muted">
          The prescription has been reviewed
          and approved.
        </p>

      </div>

      {/* Prescription details */}

      <section className="rounded-2xl border border-line bg-white p-5 shadow-sm">

        <p className="text-xs font-semibold text-muted">
          PATIENT
        </p>

        <h2 className="mt-1 font-heading text-xl font-bold text-ink">
          {patient.name}
        </h2>

        <p className="mt-1 text-sm text-muted">
          {patient.phone}
        </p>

        <div className="my-5 border-t border-line" />

        <div className="grid grid-cols-2 gap-4">

          <div>
            <p className="text-xs text-muted">
              Medicines
            </p>

            <p className="mt-1 font-semibold text-ink">
              {prescription.medicines.length}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted">
              Preferred language
            </p>

            <p className="mt-1 font-semibold text-ink">
              {languageNames[patient.language] ??
                patient.language}
            </p>
          </div>

        </div>

        <div className="mt-5 rounded-xl bg-background p-3">

          <p className="text-xs text-muted">
            Prescription ID
          </p>

          <p className="mt-1 break-all font-mono text-xs font-semibold text-ink">
            {prescription_id}
          </p>

        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-muted">

          <Clock size={14} />

          Confirmed on{" "}
          {new Date(
            confirmed_at
          ).toLocaleString("en-IN")}

        </div>

      </section>

      {/* PDF placeholder */}

      <section className="mt-5 rounded-2xl border border-line bg-white p-5 shadow-sm">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">

            <FileText size={23} />

          </div>

          <div>
            <h3 className="font-heading font-bold text-ink">
              Printable prescription
            </h3>

            <p className="mt-1 text-xs text-muted">
              PDF generation coming next.
            </p>
          </div>

        </div>

        <button
          disabled
          className="mt-4 w-full cursor-not-allowed rounded-xl border border-line py-3 text-sm font-semibold text-muted opacity-50"
        >
          Download prescription
        </button>

      </section>

      {/* WhatsApp placeholder */}

      <section className="mt-4 rounded-2xl border border-line bg-white p-5 shadow-sm">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">

            <MessageCircle size={23} />

          </div>

          <div>
            <h3 className="font-heading font-bold text-ink">
              WhatsApp voice message
            </h3>

            <p className="mt-1 text-xs text-muted">
              Delivery is not configured yet.
            </p>
          </div>

        </div>

        <button
          disabled
          className="mt-4 w-full cursor-not-allowed rounded-xl border border-line py-3 text-sm font-semibold text-muted opacity-50"
        >
          Send voice message
        </button>

      </section>

      {/* Next patient */}

      <button
        onClick={() => {
          if (
            window.confirm(
              "Start a new consultation? This confirmed prescription is not yet saved permanently."
            )
          ) {
            onNewConsultation();
          }
        }}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 font-semibold text-white"
      >

        <Plus size={21} />

        Start next consultation

      </button>

    </main>
  );
}