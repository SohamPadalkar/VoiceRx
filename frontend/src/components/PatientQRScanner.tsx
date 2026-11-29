import { useEffect, useId, useRef, useState } from "react";

import {
  Html5Qrcode,
  Html5QrcodeSupportedFormats,
} from "html5-qrcode";

import {
  X,
  ScanQrCode,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

interface PatientQRScannerProps {
  onScan: (identifier: string) => void;
  onClose: () => void;
}

export default function PatientQRScanner({
  onScan,
  onClose,
}: PatientQRScannerProps) {
  const reactId = useId();
  const readerId = `qr-reader-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const onScanRef = useRef(onScan);
  const lifecycleRef = useRef<Promise<void>>(Promise.resolve());

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    let active = true;
    let scanned = false;
    let scanner: Html5Qrcode | null = null;

    async function startScanner() {
      if (!active) return;

      try {
        scanner = new Html5Qrcode(readerId, {
          formatsToSupport: [
            Html5QrcodeSupportedFormats.QR_CODE,
          ],
          verbose: false,
        });

        await scanner.start(
          { facingMode: "environment" },
          {
            fps: 10,
            qrbox: { width: 220, height: 220 },
          },
          (decodedText) => {
            if (!active || scanned) return;

            if (
              !/^voicerx:patient:[A-Za-z0-9_-]{43}$/.test(
                decodedText.trim(),
              )
            ) {
              setError("This is not a valid VoiceRx patient QR.");
              return;
            }

            scanned = true;
            onScanRef.current(decodedText.trim());
          },
          () => {
            // Ignore frames without a readable QR code.
          },
        );

        if (active) {
          setLoading(false);
        }
      } catch {
        if (active) {
          setLoading(false);
          setError(
            "Unable to access your camera. Check camera permissions or enter the patient ID manually.",
          );
        }
      }
    }

    lifecycleRef.current =
      lifecycleRef.current.then(startScanner);

    return () => {
      active = false;

      lifecycleRef.current = lifecycleRef.current.then(
        async () => {
          if (!scanner) return;

          try {
            if (scanner.isScanning) {
              await scanner.stop();
            }
          } catch {
            // Camera may already have stopped.
          }

          try {
            scanner.clear();
          } catch {
            // Reader may already have been removed.
          }
        },
      );
    };
  }, [readerId]);

  return (
    <section className="rounded-3xl border border-line bg-white p-5">

      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary-light p-3 text-primary">
            <ScanQrCode size={24} />
          </div>

          <div>
            <h3 className="font-heading font-bold text-ink">
              Scan patient QR
            </h3>

            <p className="text-xs text-muted">
              Position the QR inside the camera frame
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close scanner"
          className="rounded-lg p-2 text-muted hover:bg-background"
        >
          <X size={22} />
        </button>
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-2 py-5 text-sm text-muted">
          <LoaderCircle size={20} className="animate-spin" />
          Starting camera...
        </div>
      )}

      <div
        id={readerId}
        className="mx-auto min-h-64 w-full max-w-sm overflow-hidden rounded-2xl bg-black"
      />

      {error && (
        <div
          role="alert"
          className="mt-4 flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="shrink-0" />
          {error}
        </div>
      )}

      <p className="mt-4 text-center text-xs text-muted">
        Ask the patient to open their personal VoiceRx QR code.
      </p>

    </section>
  );
}