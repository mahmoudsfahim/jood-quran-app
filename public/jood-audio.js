// Tap mono, 16 kHz PCM without sending any microphone signal to the speakers.
class JoodAudio extends AudioWorkletProcessor {
  constructor() {
    super();
    this.block = new Float32Array(8000);
    this.offset = 0;
  }
  process(inputs) {
    const mono = inputs[0]?.[0];
    if (mono)
      for (const value of mono) {
        this.block[this.offset++] = value;
        if (this.offset === this.block.length) {
          this.port.postMessage(this.block);
          this.offset = 0;
        }
      }
    return true;
  }
}
registerProcessor('jood-audio', JoodAudio);
