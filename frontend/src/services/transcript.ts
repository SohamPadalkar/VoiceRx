import type { StreamingEvent } from "../hooks/useStreamingRecorder";

export interface TranscriptSegment {
  index: number;
  text: string;
  isFinal: boolean;
  language: string | null;
}

export function parseTranscript(
  events: StreamingEvent[]
): TranscriptSegment[] {
  const segments = new Map<number, TranscriptSegment>();

  for (const event of events) {
    if (
      event.event !== "transcript.partial" &&
      event.event !== "transcript.final"
    ) {
      continue;
    }

    if (
      typeof event.utterance_idx !== "number" ||
      typeof event.text !== "string"
    ) {
      continue;
    }

    const index = event.utterance_idx;
    const existing = segments.get(index);
    const isFinal = event.event === "transcript.final";

    // Never overwrite a final transcript with a partial one.
    if (existing?.isFinal && !isFinal) {
      continue;
    }

    segments.set(index, {
      index,
      text: event.text.trim(),
      isFinal,
      language:
        typeof event.language === "string"
          ? event.language
          : null,
    });
  }

  return Array.from(segments.values()).sort(
    (a, b) => a.index - b.index
  );
}

export function getFinalTranscript(
  segments: TranscriptSegment[]
): string {
  return segments
    .filter((segment) => segment.isFinal)
    .map((segment) => segment.text)
    .filter(Boolean)
    .join("\n");
}