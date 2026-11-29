import {
  Stethoscope,
  Phone,
  PhoneCall,
  Building2,
  IdCard,
} from "lucide-react";

import type { DoctorSummary } from "../types";

interface DoctorContactCardProps {
  doctor: DoctorSummary | null;
}

export default function DoctorContactCard({
  doctor,
}: DoctorContactCardProps) {

  if (!doctor) {
    return (
      <div className="rounded-xl bg-background p-4 text-sm text-muted">
        Doctor contact information is unavailable
        for this prescription.
      </div>
    );
  }

  const phone = doctor.phone.replace(/[^\d+]/g, "");

  return (
    <section className="rounded-2xl border border-line bg-white p-5">

      <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted">
        Your consulting doctor
      </p>

      <div className="flex items-center gap-4">

        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary-light text-primary">
          <Stethoscope size={28} />
        </div>

        <div className="min-w-0">
          <h3 className="font-heading text-lg font-bold text-ink">
            {doctor.full_name}
          </h3>

          <p className="mt-1 flex items-center gap-2 text-sm text-muted">
            <Building2 size={14} />
            {doctor.clinic_name}
          </p>
        </div>

      </div>

      <div className="mt-5 space-y-3 border-t border-line pt-4">

        <div className="flex items-center gap-3">
          <IdCard size={18} className="shrink-0 text-primary" />

          <div>
            <p className="text-xs text-muted">
              Registration number
            </p>

            <p className="text-sm font-medium text-ink">
              {doctor.registration_number}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Phone size={18} className="shrink-0 text-primary" />

          <div>
            <p className="text-xs text-muted">
              Clinic contact
            </p>

            <p className="text-sm font-medium text-ink">
              {doctor.phone}
            </p>
          </div>
        </div>

      </div>

      {phone && (
        <a
          href={`tel:${phone}`}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-white transition hover:bg-primary-dark"
        >
          <PhoneCall size={18} />
          Call clinic
        </a>
      )}

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Contact your doctor if you have questions
        about your medication or follow-up instructions.
      </p>

    </section>
  );
}