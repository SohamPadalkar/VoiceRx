import { useRef, useState } from "react";
import {
  Download,
  Printer,
  LoaderCircle,
  FileText,
  AlertCircle,
} from "lucide-react";

import {
  downloadPrescriptionPdf,
  getApiError,
} from "../services/api";

interface Props {
  prescriptionId: string;
}

export default function PrescriptionActions({
  prescriptionId,
}: Props) {
  const [loading, setLoading] = useState<
    "download" | "print" | null
  >(null);

  const [error, setError] = useState("");
  const busyRef = useRef(false);

  async function handleDownload() {
    if (busyRef.current) return;

    busyRef.current = true;
    setLoading("download");
    setError("");

    try {
      const pdf = await downloadPrescriptionPdf(
        prescriptionId,
      );

      const url = URL.createObjectURL(pdf);

      const link = document.createElement("a");
      link.href = url;
      link.download = `${prescriptionId}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(
        () => URL.revokeObjectURL(url),
        30000,
      );
    } catch (err) {
      setError(await resolvePdfError(err));
    } finally {
      busyRef.current = false;
      setLoading(null);
    }
  }

  async function handlePrint() {
    if (busyRef.current) return;

    setError("");

    const printWindow = window.open(
      "",
      "_blank",
    );

    if (!printWindow) {
      setError(
        "Allow pop-ups to open the prescription.",
      );
      return;
    }

    busyRef.current = true;
    setLoading("print");

    printWindow.document.title =
      "VoiceRx Prescription";

    printWindow.document.body.textContent =
      "Preparing your prescription...";

    try {
      const pdf = await downloadPrescriptionPdf(
        prescriptionId,
      );

      const url = URL.createObjectURL(pdf);

      printWindow.opener = null;
      printWindow.location.href = url;

      window.setTimeout(
        () => URL.revokeObjectURL(url),
        300000,
      );
    } catch (err) {
      printWindow.close();
      setError(await resolvePdfError(err));
    } finally {
      busyRef.current = false;
      setLoading(null);
    }
  }

  async function resolvePdfError(
    err: unknown,
  ): Promise<string> {
    const response = (
      err as { response?: { data?: unknown } }
    )?.response;

    if (response?.data instanceof Blob) {
      try {
        const data = JSON.parse(
          await response.data.text(),
        );

        if (typeof data.detail === "string") {
          return data.detail;
        }
      } catch {
        // Fall back to the generic API error.
      }
    }

    return getApiError(err);
  }

  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <div className="rounded-xl bg-primary-light p-3 text-primary">
          <FileText size={22} />
        </div>

        <div>
          <h2 className="font-heading font-semibold text-ink">
            Prescription PDF
          </h2>

          <p className="text-xs text-muted">
            A5 format · Ready to print
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={handleDownload}
          disabled={loading !== null}
          className="flex items-center justify-center gap-2 rounded-xl bg-primary px-3 py-3.5 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:opacity-50"
        >
          {loading === "download" ? (
            <LoaderCircle
              size={18}
              className="animate-spin"
            />
          ) : (
            <Download size={18} />
          )}

          Download
        </button>

        <button
          onClick={handlePrint}
          disabled={loading !== null}
          className="flex items-center justify-center gap-2 rounded-xl border border-line bg-white px-3 py-3.5 text-sm font-semibold text-ink transition hover:bg-gray-50 disabled:opacity-50"
        >
          {loading === "print" ? (
            <LoaderCircle
              size={18}
              className="animate-spin"
            />
          ) : (
            <Printer size={18} />
          )}

          Print
        </button>
      </div>

      {error && (
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle
            size={17}
            className="mt-0.5 shrink-0"
          />

          <p>{error}</p>
        </div>
      )}

      <p className="mt-3 text-xs text-muted">
        Print and sign the prescription before
        handing it to the patient.
      </p>
    </section>
  );
}