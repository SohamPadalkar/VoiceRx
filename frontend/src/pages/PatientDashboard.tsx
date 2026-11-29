import {
  HeartPulse,
  QrCode,
  FileText,
  Headphones,
  LogOut,
} from "lucide-react";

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
  return (
    <main className="mx-auto max-w-3xl p-5">

      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary-light p-3 text-primary">
            <HeartPulse size={25} />
          </div>

          <div>
            <h1 className="font-heading text-xl font-bold text-ink">
              VoiceRx
            </h1>
            <p className="text-xs text-muted">Patient portal</p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="flex items-center gap-2 rounded-xl border border-line px-4 py-2 text-sm text-muted"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>

      <div className="mb-6 rounded-3xl bg-primary p-7 text-white">
        <p className="mb-2 text-sm opacity-80">Welcome back</p>

        <h2 className="font-heading text-3xl font-bold">
          {patient.full_name}
        </h2>

        <p className="mt-3 text-sm opacity-80">
          Preferred language: {languageNames[patient.language]}
        </p>
      </div>

      <div className="mb-5 rounded-2xl border border-line bg-white p-6">
        <QrCode size={30} className="mb-3 text-primary" />

        <h3 className="font-heading text-lg font-bold text-ink">
          Your patient identity
        </h3>

        <p className="mt-2 text-sm text-muted">
          Your personal patient ID.
        </p>

        <div className="mt-4 break-all rounded-xl bg-background p-3 font-mono text-xs">
          {patient.patient_id}
        </div>

        <p className="mt-3 text-xs text-muted">
          QR code scanning will be available in the next update.
        </p>
      </div>

      <div className="rounded-2xl border border-line bg-white p-6">
        <FileText size={28} className="mb-3 text-primary" />

        <h3 className="font-heading text-lg font-bold text-ink">
          Your prescriptions
        </h3>

        <div className="py-10 text-center">
          <Headphones size={36} className="mx-auto mb-4 text-muted" />

          <p className="font-medium text-ink">
            Prescription history coming soon
          </p>

          <p className="mt-2 text-sm text-muted">
            Your prescriptions and voice instructions will appear here.
          </p>
        </div>
      </div>

    </main>
  );
}