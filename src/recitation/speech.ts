import FFT from 'fft.js';
import alphabet from './vocab.json';

export interface Word {
  anchors?: number[];
  text: string;
  confidence: number;
  start: number;
  end: number;
}

export function audible(pcm: Float32Array) {
  let active = 0,
    clipped = 0,
    crossings = 0;
  for (let i = 0; i + 320 <= pcm.length; i += 320) {
    let energy = 0,
      flips = 0;
    for (let j = i; j < i + 320; j++) {
      energy += pcm[j] ** 2;
      if (Math.abs(pcm[j]) >= 0.999) clipped++;
      if (pcm[j] * pcm[j - 1] < 0) flips++;
    }
    if (energy / 320 > 0.000016) {
      active++;
      crossings += flips;
    }
  }
  return active >= 12 && clipped < pcm.length * 0.1 && crossings / active < 105 && crossings > 0;
}

// NeMo per-feature normalization, centered 25 ms Hann frames every 10 ms.
export function features(samples: Float32Array, filters: Float32Array) {
  const frames = Math.floor(samples.length / 160);
  const data = new Float32Array(80 * frames);
  const fft = new FFT(512);
  const input = new Float32Array(512),
    spectrum = fft.createComplexArray();
  const power = new Float32Array(257);
  const hann = Float32Array.from(
    { length: 400 },
    (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / 399),
  );
  const bands = Array.from({ length: 80 }, (_, b) => {
    const weights = filters.subarray(b * 257, (b + 1) * 257);
    const bins = Array.from(weights.keys()).filter((k) => weights[k] > 0);
    return { weights, bins };
  });
  for (let t = 0; t < frames; t++) {
    for (let i = 0; i < 400; i++) {
      const k = t * 160 + i - 200;
      input[i + 56] =
        k < 0 || k >= samples.length ? 0 : (samples[k] - 0.97 * (samples[k - 1] || 0)) * hann[i];
    }
    fft.realTransform(spectrum, input);
    for (let k = 0; k < 257; k++) power[k] = spectrum[2 * k] ** 2 + spectrum[2 * k + 1] ** 2;
    bands.forEach(({ bins, weights }, b) => {
      let sum = 0;
      for (const k of bins) sum += weights[k] * power[k];
      data[b * frames + t] = Math.log(sum + 2 ** -24);
    });
  }
  for (let b = 0; b < 80; b++) {
    const band = data.subarray(b * frames, (b + 1) * frames);
    const mean = band.reduce((a, x) => a + x, 0) / frames;
    const sd = Math.sqrt(band.reduce((a, x) => a + (x - mean) ** 2, 0) / (frames - 1));
    for (let i = 0; i < frames; i++) band[i] = (band[i] - mean) / (sd + 1e-5);
  }
  return { data, frames };
}

// CTC greedy path. Token evidence is a heuristic, not a calibrated probability.
export function decode(logs: Float32Array, frames: number): Word[] {
  const n = alphabet.length + 1;
  let previous = -1,
    word = '',
    start = 0,
    end = 0,
    sum = 0,
    count = 0;
  const words: Word[] = [];
  let anchors: number[] = [];
  function flush() {
    if (count) words.push({ anchors, text: word, confidence: Math.exp(sum / count), start, end });
    anchors = [];
    word = '';
    sum = count = 0;
  }
  for (let t = 0; t < frames; t++) {
    const offset = t * n;
    let id = 0;
    for (let j = 1; j < n; j++) if (logs[offset + j] > logs[offset + id]) id = j;
    if (id === previous) continue;
    previous = id;
    if (id === alphabet.length) continue;
    if (!id) {
      flush();
      continue;
    }
    if (!word) start = t * 0.04;
    end = (t + 1) * 0.04;
    word += alphabet[id];
    if (/[ء-غف-يٱ]/.test(alphabet[id])) {
      anchors.push(t * 0.04 - start);
      sum += logs[offset + id];
      count++;
    }
  }
  flush();
  return words;
}
