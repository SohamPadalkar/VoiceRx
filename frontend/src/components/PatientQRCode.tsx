import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";

import {
  QrCode,
  Copy,
  Check,
  ShieldCheck,
} from "lucide-react";

import type { PatientProfile } from "../types/auth";

interface PatientQRCodeProps {
  patient: PatientProfile;
}

export default function PatientQRCode({
  patient,
}: PatientQRCodeProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  const qrValue = `voicerx:patient:${patient.qr_token}`;

  async function copyPatientId() {
    try {
      await navigator.clipboard.writeText(
        patient.patient_id,
      );

      setCopied(true);
      setCopyError("");

      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError("Unable to copy. Select the ID manually.");
    }
  }

  return (
    <section className="rounded-3xl border border-line bg-white p-6">

      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-primary-light p-3 text-primary">
          <QrCode size={24} />
        </div>

        <div>
          <h3 className="font-heading text-lg font-bold text-ink">
            Your patient QR
          </h3>

          <p className="text-xs text-muted">
            Your digital identity at the clinic
          </p>
        </div>
      </div>

      <div className="my-6 flex flex-col items-center">

        <div className="rounded-2xl border border-line bg-white p-5">
          <QRCodeSVG
            value={qrValue}
            size={220}
            level="M"
            marginSize={4}
            bgColor="#FFFFFF"
            fgColor="#111827"
          />
        </div>

        <h4 className="mt-4 font-semibold text-ink">
          {patient.full_name}
        </h4>

        <p className="mt-1 text-center text-sm text-muted">
          Show this QR code to your doctor before
          starting a consultation.
        </p>
      </div>

      <div className="rounded-xl bg-background p-4">
        <p className="mb-2 text-xs font-medium text-muted">
          Patient ID
        </p>

        <div className="flex items-center gap-3">
          <span className="flex-1 break-all font-mono text-xs text-ink">
            {patient.patient_id}
          </span>

          <button
            onClick={copyPatientId}
            aria-label="Copy patient ID"
            className="rounded-lg border border-line bg-white p-2 text-primary"
          >
            {copied ? (
              <Check size={18} />
            ) : (
              <Copy size={18} />
            )}
          </button>
        </div>

        {copyError && (
          <p className="mt-2 text-xs text-red-600">
            {copyError}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-start gap-2 text-xs text-muted">
        <ShieldCheck
          size={18}
          className="shrink-0 text-primary"
        />

        <p>
          This QR identifies your patient account.
          It does not contain your medical records.
          Share it only with your healthcare provider.
        </p>
      </div>

    </section>
  );
}