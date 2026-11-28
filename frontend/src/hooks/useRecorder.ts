import { useEffect, useRef, useState } from "react";

export function useRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef(0);
  const mountedRef = useRef(true);
  const startingRef = useRef(false);

  async function startRecording() {
    if (startingRef.current || recorderRef.current?.state === "recording") {
      return;
    }

    startingRef.current = true;
    setIsStarting(true);
    setError(null);
    setAudioBlob(null);
    setSeconds(0);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Microphone access requires localhost or HTTPS."
        );
      }

      if (typeof MediaRecorder === "undefined") {
        throw new Error("Recording is not supported by this browser.");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      chunksRef.current = [];

      const supportedType = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
      ].find((type) => MediaRecorder.isTypeSupported(type));

      const recorder = new MediaRecorder(
        stream,
        supportedType ? { mimeType: supportedType } : undefined
      );

      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || chunksRef.current[0]?.type,
        });

        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        chunksRef.current = [];

        if (mountedRef.current) {
          setAudioBlob(blob);
          setIsRecording(false);
        }
      };

      recorder.onerror = () => {
        stream.getTracks().forEach((track) => track.stop());

        if (mountedRef.current) {
          setError("Recording failed. Please try again.");
          setIsRecording(false);
        }
      };

      recorder.start();
      startedAtRef.current = Date.now();
      setIsRecording(true);

    } catch (err) {
      streamRef.current?.getTracks().forEach(
        (track) => track.stop()
      );

      if (mountedRef.current) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to access the microphone."
        );
      }
    } finally {
      startingRef.current = false;

      if (mountedRef.current) {
        setIsStarting(false);
      }
    }
  }

  function stopRecording() {
    const recorder = recorderRef.current;

    if (recorder?.state === "recording") {
      recorder.stop();
      setIsRecording(false);
    }
  }

  useEffect(() => {
    if (!isRecording) return;

    const timer = window.setInterval(() => {
      setSeconds(
        Math.floor((Date.now() - startedAtRef.current) / 1000)
      );
    }, 200);

    // Initial REST transcription supports short recordings.
    const limit = window.setTimeout(stopRecording, 28000);

    return () => {
      window.clearInterval(timer);
      window.clearTimeout(limit);
    };
  }, [isRecording]);

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      const recorder = recorderRef.current;

      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.ondataavailable = null;
        recorder.stop();
      }

      streamRef.current?.getTracks().forEach(
        (track) => track.stop()
      );

      chunksRef.current = [];
    };
  }, []);

  return {
    isRecording,
    isStarting,
    seconds,
    audioBlob,
    error,
    startRecording,
    stopRecording,
  };
}