import { Mic, Square, ArrowLeft } from "lucide-react";

import { useStreamingRecorder } from "../hooks/useStreamingRecorder";

interface Props {
  onBack: () => void;
}

export default function StreamingTestPage({ onBack }: Props) {
  const {
    status,
    seconds,
    events,
    error,
    startRecording,
    stopRecording,
  } = useStreamingRecorder();

  const time =
    `${Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0")}:` +
    `${(seconds % 60)
      .toString()
      .padStart(2, "0")}`;

  const busy =
    status === "connecting" ||
    status === "finishing";

  return (
    <main className="mx-auto max-w-2xl px-5 py-8">

      <button
        onClick={onBack}
        className="mb-6 flex items-center gap-2 text-sm text-muted"
      >
        <ArrowLeft size={18} />
        Back
      </button>

      <h2 className="font-heading text-3xl font-extrabold">
        Realtime streaming test
      </h2>

      <p className="mt-2 text-sm text-muted">
        Testing continuous speech recognition.
      </p>

      <section className="my-6 rounded-2xl border border-line bg-white p-6 text-center">

        <div className="relative mx-auto flex h-32 w-32 items-center justify-center">

          <div
            className={`absolute inset-0 rounded-full bg-primary/15 ${
              status === "recording" ? "mic-pulse" : ""
            }`}
          />

          <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-primary text-white">
            <Mic size={40} />
          </div>

        </div>

        <p className="mt-5 font-heading text-5xl font-extrabold tabular-nums">
          {time}
        </p>

        <p className="mt-3 font-semibold capitalize text-primary">
          {status}
        </p>

        {status === "recording" ? (
          <button
            onClick={stopRecording}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 font-semibold text-white"
          >
            <Square size={18} />
            Stop streaming
          </button>
        ) : (
          <button
            onClick={startRecording}
            disabled={busy}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 font-semibold text-white disabled:opacity-40"
          >
            <Mic size={18} />

            {status === "connecting"
              ? "Connecting..."
              : status === "finishing"
                ? "Finalising..."
                : "Start streaming"}
          </button>
        )}

      </section>

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <section className="rounded-2xl border border-line bg-white p-5">

        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-bold">
            Received events
          </h3>

          <span className="text-sm text-muted">
            {events.length} events
          </span>
        </div>

        <div className="max-h-96 space-y-3 overflow-auto">

          {events.length === 0 && (
            <p className="text-sm text-muted">
              Waiting for server events...
            </p>
          )}

          {events.map((event, index) => (
            <div
              key={index}
              className="rounded-lg bg-background p-3"
            >
              <p className="mb-2 text-xs font-bold text-primary">
                {event.event}
              </p>

              <pre className="whitespace-pre-wrap break-all text-xs">
                {JSON.stringify(event, null, 2)}
              </pre>
            </div>
          ))}

        </div>

      </section>
    </main>
  );
}