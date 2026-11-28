import { useEffect, useRef, useState } from "react";

type StreamingStatus =
    | "idle"
    | "connecting"
    | "recording"
    | "finishing"
    | "completed"
    | "error";

export interface StreamingEvent {
    event: string;
    [key: string]: unknown;
}

export function useStreamingRecorder() {
    const [status, setStatus] =
        useState<StreamingStatus>("idle");

    const [seconds, setSeconds] = useState(0);

    const [events, setEvents] =
        useState<StreamingEvent[]>([]);

    const [error, setError] =
        useState<string | null>(null);

    const socketRef = useRef<WebSocket | null>(null);
    const contextRef = useRef<AudioContext | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const workletRef = useRef<AudioWorkletNode | null>(null);
    const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

    const startedAtRef = useRef(0);
    const activeRef = useRef(false);
    const generationRef = useRef(0);
    const timeoutRef = useRef<number | null>(null);

    function clearTimeoutRef() {
        if (timeoutRef.current !== null) {
            window.clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
    }

    function releaseMicrophone() {
        workletRef.current?.disconnect();
        sourceRef.current?.disconnect();

        workletRef.current = null;
        sourceRef.current = null;

        streamRef.current?.getTracks().forEach(
            (track) => track.stop()
        );

        streamRef.current = null;

        const context = contextRef.current;
        contextRef.current = null;

        if (context && context.state !== "closed") {
            void context.close().catch(() => { });
        }
    }

    function cleanup() {
        generationRef.current++;
        activeRef.current = false;

        clearTimeoutRef();
        releaseMicrophone();

        const socket = socketRef.current;
        socketRef.current = null;

        if (socket) {
            socket.onmessage = null;
            socket.onerror = null;
            socket.onclose = null;
            socket.close();
        }
    }

    function fail(message: string) {
        cleanup();
        setError(message);
        setStatus("error");
    }

    async function startRecording() {
        if (activeRef.current) return;

        activeRef.current = true;

        const generation = ++generationRef.current;

        setStatus("connecting");
        setError(null);
        setEvents([]);
        setSeconds(0);

        try {
            if (!navigator.mediaDevices?.getUserMedia) {
                throw new Error(
                    "Microphone access requires localhost or HTTPS."
                );
            }

            const stream =
                await navigator.mediaDevices.getUserMedia({
                    audio: {
                        channelCount: 1,
                        echoCancellation: true,
                        noiseSuppression: true,
                        autoGainControl: true,
                    },
                });

            if (generation !== generationRef.current) {
                stream.getTracks().forEach((track) => track.stop());
                return;
            }

            streamRef.current = stream;

            const context = new AudioContext({
                sampleRate: 16000,
            });

            contextRef.current = context;

            if (context.sampleRate !== 16000) {
                throw new Error(
                    "This browser could not initialise 16 kHz audio."
                );
            }

            await context.resume();

            await context.audioWorklet.addModule(
                "/pcm-processor.js"
            );

            if (generation !== generationRef.current) return;

            const protocol =
                window.location.protocol === "https:"
                    ? "wss:"
                    : "ws:";

            const socket = new WebSocket(
                `${protocol}//${window.location.host}/api/speech/stream`
            );

            socketRef.current = socket;

            timeoutRef.current = window.setTimeout(() => {
                fail("Speech recognition connection timed out.");
            }, 25000);

            socket.onmessage = (message) => {
                if (generation !== generationRef.current) return;

                try {
                    const data = JSON.parse(
                        message.data
                    ) as StreamingEvent;

                    // Temporary diagnostics: use fictional speech only.
                    

                    setEvents((previous) => [...previous, data]);

                    if (data.event === "session.begin") {
                        clearTimeoutRef();

                        const source =
                            context.createMediaStreamSource(stream);

                        const worklet = new AudioWorkletNode(
                            context,
                            "pcm-processor",
                            {
                                channelCount: 1,
                                channelCountMode: "explicit",
                                numberOfInputs: 1,
                                numberOfOutputs: 1,
                                outputChannelCount: [1],
                            }
                        );

                        sourceRef.current = source;
                        workletRef.current = worklet;

                        worklet.port.onmessage = (event) => {
                            if (generation !== generationRef.current) {
                                return;
                            }

                            if (event.data === "flushed") {
                                releaseMicrophone();

                                if (socket.readyState === WebSocket.OPEN) {
                                    socket.send(
                                        JSON.stringify({ event: "end" })
                                    );
                                }

                                return;
                            }

                            if (
                                event.data instanceof ArrayBuffer &&
                                socket.readyState === WebSocket.OPEN
                            ) {
                                if (socket.bufferedAmount > 320000) {
                                    fail("Network too slow for live audio.");
                                    return;
                                }

                                socket.send(event.data);
                            }
                        };

                        const silentOutput = context.createGain();
                        silentOutput.gain.value = 0;

                        source.connect(worklet);
                        worklet.connect(silentOutput);
                        silentOutput.connect(context.destination);

                        startedAtRef.current = Date.now();
                        setStatus("recording");
                    }

                    if (data.event === "session.end") {
                        cleanup();
                        setStatus("completed");
                    }

                    if (data.event === "error") {
                        fail(
                            typeof data.message === "string"
                                ? data.message
                                : "Speech recognition failed."
                        );
                    }
                } catch {
                    fail("Unable to process speech streaming event.");
                }
            };

            socket.onerror = () => {
                fail("Unable to connect to speech recognition.");
            };

            socket.onclose = () => {
                if (activeRef.current) {
                    fail("Speech recognition connection was interrupted.");
                }
            };

        } catch (err) {
            if (generation !== generationRef.current) return;

            fail(
                err instanceof Error
                    ? err.message
                    : "Unable to start microphone."
            );
        }
    }

    function stopRecording() {
        if (status !== "recording") return;

        setStatus("finishing");

        if (!workletRef.current) {
            fail("Audio processor is unavailable.");
            return;
        }

        timeoutRef.current = window.setTimeout(() => {
            fail("Timed out waiting for the final transcript.");
        }, 20000);

        workletRef.current.port.postMessage("flush");
    }

    useEffect(() => {
        if (status !== "recording") return;

        const timer = window.setInterval(() => {
            setSeconds(
                Math.floor(
                    (Date.now() - startedAtRef.current) / 1000
                )
            );
        }, 200);

        return () => window.clearInterval(timer);
    }, [status]);

    useEffect(() => {
        return () => cleanup();
    }, []);

    return {
        status,
        seconds,
        events,
        error,
        startRecording,
        stopRecording,
    };
}