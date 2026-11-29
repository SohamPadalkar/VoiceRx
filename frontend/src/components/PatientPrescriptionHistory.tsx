import { useCallback, useEffect, useState } from "react";

import {
  FileText,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  ClipboardList,
} from "lucide-react";

import { getMyPrescriptions } from "../services/patient";
import { getApiError } from "../services/api";

import PatientPrescriptionCard from "./PatientPrescriptionCard";

import type { ConfirmedPrescription } from "../types";

export default function PatientPrescriptionHistory() {
  const [prescriptions, setPrescriptions] = useState<
    ConfirmedPrescription[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadPrescriptions() {
      setLoading(true);
      setError("");

      try {
        const result = await getMyPrescriptions();

        if (active) {
          setPrescriptions(result);
        }
      } catch (error) {
        if (active) {
          setError(getApiError(error));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadPrescriptions();

    return () => {
      active = false;
    };
  }, [refreshKey]);

  return (
    <section className="space-y-4">

      {/* Section heading */}

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary-light p-3 text-primary">
            <FileText size={22} />
          </div>

          <div>
            <h2 className="font-heading text-lg font-bold text-ink">
              Your prescriptions
            </h2>

            <p className="text-xs text-muted">
              Your consultation history
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          aria-label="Refresh prescriptions"
          className="rounded-xl border border-line bg-white p-3 text-primary transition hover:bg-primary-light disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={loading ? "animate-spin" : ""}
          />
        </button>
      </div>

      {/* Loading */}

      {loading && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-white p-8">
          <LoaderCircle
            size={28}
            className="animate-spin text-primary"
          />

          <p className="text-sm text-muted">
            Loading your prescriptions...
          </p>
        </div>
      )}

      {/* Error */}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-5"
        >
          <div className="flex items-start gap-3 text-sm text-red-700">
            <AlertCircle
              size={20}
              className="shrink-0"
            />

            {error}
          </div>

          <button
            type="button"
            onClick={refresh}
            className="mt-4 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-red-700"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty state */}

      {!loading &&
        !error &&
        prescriptions.length === 0 && (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-white p-8 text-center">
            <div className="mb-4 rounded-2xl bg-primary-light p-4 text-primary">
              <ClipboardList size={32} />
            </div>

            <h3 className="font-heading font-bold text-ink">
              No prescriptions yet
            </h3>

            <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
              Show your patient QR code to your doctor.
              Once they confirm your prescription, it will
              automatically appear here.
            </p>
          </div>
        )}

      {/* Prescription list */}

      {!loading && !error && prescriptions.length > 0 && (
        <>
          <p className="text-xs text-muted">
            {prescriptions.length}{" "}
            {prescriptions.length === 1
              ? "consultation"
              : "consultations"}
          </p>

          <div className="space-y-3">
            {prescriptions.map((confirmed) => (
              <PatientPrescriptionCard
                key={confirmed.prescription_id}
                confirmed={confirmed}
              />
            ))}
          </div>
        </>
      )}

    </section>
  );
}