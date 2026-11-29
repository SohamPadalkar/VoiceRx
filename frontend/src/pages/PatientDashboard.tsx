import { useState } from "react";

import {
  HeartPulse,
  LogOut,
  QrCode,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
} from "lucide-react";

import PatientQRCode from "../components/PatientQRCode";
import PatientPrescriptionHistory from "../components/PatientPrescriptionHistory";

import type { PatientProfile } from "../types/auth";

interface PatientDashboardProps {
  patient: PatientProfile;
  onLogout: () => void;
}

const languageNames = {
  "en-IN": "English",
  "hi-IN": "हिन्दी",
  "mr-IN": "मराठी",
};

export default function PatientDashboard({
  patient,
  onLogout,
}: PatientDashboardProps) {
  const [showQR, setShowQR] = useState(false);

  return (
    <div className="min-h-screen bg-background">

      {/* Header */}

      <header className="sticky top-0 z-50 border-b border-line bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-5 py-4">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-primary p-3 text-white">
              <HeartPulse size={24} />
            </div>

            <div>
              <h1 className="font-heading text-xl font-extrabold tracking-tight">
                Voice<span className="text-primary">Rx</span>
              </h1>

              <p className="text-xs text-muted">
                Patient portal
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-2 rounded-xl border border-line px-4 py-2.5 text-sm font-medium text-ink transition hover:bg-background"
          >
            <LogOut size={16} />
            Logout
          </button>

        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-5 py-6">

        {/* Welcome banner */}

        <section className="rounded-3xl bg-primary p-6 text-white sm:p-8">
          <p className="text-sm text-white/75">
            Welcome back
          </p>

          <h2 className="mt-2 font-heading text-3xl font-extrabold">
            {patient.full_name}
          </h2>

          <p className="mt-2 text-sm text-white/85">
            Your health, in your language.
          </p>

          <div className="mt-5 inline-flex rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium">
            Preferred language: {languageNames[patient.language]}
          </div>
        </section>

        {/* Collapsible QR */}

        <section className="overflow-hidden rounded-2xl border border-line bg-white">

          <button
            type="button"
            aria-expanded={showQR}
            onClick={() => setShowQR(!showQR)}
            className="flex w-full items-center gap-4 p-5 text-left"
          >
            <div className="rounded-xl bg-primary-light p-3 text-primary">
              <QrCode size={25} />
            </div>

            <div className="flex-1">
              <h3 className="font-heading font-bold text-ink">
                Your patient QR
              </h3>

              <p className="mt-1 text-xs text-muted">
                Show at your next consultation
              </p>
            </div>

            {showQR ? (
              <ChevronUp size={20} className="text-muted" />
            ) : (
              <ChevronDown size={20} className="text-muted" />
            )}
          </button>

          {showQR && (
            <div className="border-t border-line p-3">
              <PatientQRCode patient={patient} />
            </div>
          )}

        </section>

        {/* Prescription history */}

        <PatientPrescriptionHistory
          key={patient.patient_id}
        />

        {/* Footer */}

        <footer className="flex items-center justify-center gap-2 py-4 text-center text-xs text-muted">
          <ShieldCheck
            size={16}
            className="shrink-0 text-primary"
          />

          Prescriptions are reviewed and confirmed by your doctor.
        </footer>

      </main>
    </div>
  );
}