export function isBrowserSpeechSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    "SpeechSynthesisUtterance" in window
  );
}

export function stopBrowserSpeech(): void {
  if (isBrowserSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}

interface SpeakOptions {
  text: string;
  language: "en-IN" | "hi-IN" | "mr-IN";
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

export function speakText({
  text,
  language,
  onStart,
  onEnd,
  onError,
}: SpeakOptions): void {
  if (!isBrowserSpeechSupported()) {
    onError?.(
      "Speech playback is not supported by this browser.",
    );
    return;
  }

  if (!text.trim()) {
    onError?.("No audio instructions are available.");
    return;
  }

  const synthesis = window.speechSynthesis;

  synthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  utterance.lang = language;
  utterance.rate = 0.85;
  utterance.pitch = 1;
  utterance.volume = 1;

  const voices = synthesis.getVoices();

  const exactVoice = voices.find(
    (voice) =>
      voice.localService &&
      voice.lang.toLowerCase() === language.toLowerCase(),
  );

  const matchingVoice = voices.find(
    (voice) =>
      voice.localService &&
      voice.lang
        .toLowerCase()
        .startsWith(language.split("-")[0].toLowerCase()),
  );

  const voice = exactVoice ?? matchingVoice;

  if (!voice) {
    onError?.(
      "A compatible local voice is not installed. " +
        "Please read the written instructions instead.",
    );
    return;
  }

  utterance.voice = voice;

  utterance.onstart = () => {
    onStart?.();
  };

  utterance.onend = () => {
    onEnd?.();
  };

  utterance.onerror = (event) => {
    if (
      event.error === "interrupted" ||
      event.error === "canceled"
    ) {
      onEnd?.();
      return;
    }

    onError?.("Unable to play the audio instructions.");
  };

  synthesis.speak(utterance);
}