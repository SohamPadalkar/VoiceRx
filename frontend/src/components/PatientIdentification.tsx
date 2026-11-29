import { useRef, useState } from "react";

import {
  ScanQrCode,
  Keyboard,
  Search,
  LoaderCircle,
  UserRound,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";

import PatientQRScanner from "./PatientQRScanner";

import { lookupPatient } from "../services/patient";
import { getApiError } from "../services/api";

import type { PatientLookupResponse } from "../types/auth";

interface PatientIdentificationProps {
  onPatientFound: (
    patient: PatientLookupResponse,
  ) => void;

  onClear: () => void;
}

export default function PatientIdentification({
  onPatientFound,
  onClear,
}: PatientIdentificationProps) {
  const [scannerOpen, setScannerOpen] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [patient, setPatient] =
    useState<PatientLookupResponse | null>(null);

  const requestInProgress = useRef(false);

  async function findPatient(value: string) {
    if (!value.trim() || requestInProgress.current) {
      return;
    }

    requestInProgress.current = true;

    setScannerOpen(false);
    setLoading(true);
    setError("");

    try {
      const result = await lookupPatient(value);

      setPatient(result);
      onPatientFound(result);
    } catch (error) {
      setError(getApiError(error));
    } finally {
      requestInProgress.current = false;
      setLoading(false);
    }
  }

  function clearPatient() {
    setPatient(null);
    setIdentifier("");
    setError("");
    onClear();
  }

  if (patient) {
    return (
      <div className="rounded-2xl border border-primary bg-primary-light p-5">

        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary">
            <CheckCircle2 size={20} />

            <span className="text-sm font-semibold">
              Registered patient found
            </span>
          </div>

          <button
            type="button"
            onClick={clearPatient}
            aria-label="Remove selected patient"
            className="rounded-lg p-2 text-muted"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-white p-3 text-primary">
            <UserRound size={28} />
          </div>

          <div>
            <h3 className="font-heading text-lg font-bold text-ink">
              {patient.full_name}
            </h3>

            <p className="text-sm text-muted">
              {patient.phone}
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs text-muted">
          Verify the patient's identity before beginning
          the consultation.
        </p>

      </div>
    );
  }

  return (
    <section className="space-y-4">

      <div>
        <h3 className="font-heading text-lg font-bold text-ink">
          Identify patient
        </h3>

        <p className="mt-1 text-sm text-muted">
          Connect this consultation to a VoiceRx patient account.
        </p>
      </div>

      {scannerOpen ? (
        <PatientQRScanner
          onScan={(value) => {
            void findPatient(value);
          }}
          onClose={() => setScannerOpen(false)}
        />
      ) : (
        <button
          type="button"
          disabled={loading}
          onClick={() => {
            setError("");
            setScannerOpen(true);
          }}
          className="flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-primary bg-primary-light p-6 font-semibold text-primary disabled:opacity-50"
        >
          <ScanQrCode size={26} />
          Scan patient QR code
        </button>
      )}

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-line" />

        <span className="text-xs text-muted">OR</span>

        <div className="h-px flex-1 bg-line" />
      </div>

      <div>
        <label
          htmlFor="patientIdentifier"
          className="mb-2 flex items-center gap-2 text-sm font-medium text-ink"
        >
          <Keyboard size={16} />
          Enter patient ID
        </label>

        <div className="flex gap-2">
          <input
            id="patientIdentifier"
            value={identifier}
            disabled={loading}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="VRX-P-..."
            className="min-w-0 flex-1 rounded-xl border border-line px-4 py-3 text-sm outline-none focus:border-primary"
          />

          <button
            type="button"
            disabled={loading || !identifier.trim()}
            onClick={() => {
              void findPatient(identifier);
            }}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-medium text-white disabled:opacity-50"
          >
            {loading ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : (
              <Search size={18} />
            )}

            Find
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="shrink-0" />
          {error}
        </div>
      )}

      <p className="text-center text-xs text-muted">
        Patient doesn't have an account? Continue with manual entry.
      </p>

    </section>
  );
}