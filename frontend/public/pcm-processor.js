class PCMProcessor extends AudioWorkletProcessor {
  constructor() {
    super();

    this.chunkSize = 1600;
    this.buffer = new Int16Array(this.chunkSize);
    this.offset = 0;
    this.active = true;

    this.port.onmessage = (event) => {
      if (event.data === "flush") {
        this.active = false;

        if (this.offset > 0) {
          const remaining = this.buffer.slice(0, this.offset);

          this.port.postMessage(
            remaining.buffer,
            [remaining.buffer]
          );

          this.offset = 0;
        }

        this.port.postMessage("flushed");
      }
    };
  }

  process(inputs) {
    if (!this.active) return true;

    const channel = inputs[0]?.[0];

    if (!channel) return true;

    for (let i = 0; i < channel.length; i++) {
      const sample = Math.max(-1, Math.min(1, channel[i]));

      this.buffer[this.offset++] =
        sample < 0
          ? sample * 0x8000
          : sample * 0x7fff;

      if (this.offset === this.chunkSize) {
        const chunk = this.buffer;

        this.port.postMessage(chunk.buffer, [chunk.buffer]);

        this.buffer = new Int16Array(this.chunkSize);
        this.offset = 0;
      }
    }

    return true;
  }
}

registerProcessor("pcm-processor", PCMProcessor);