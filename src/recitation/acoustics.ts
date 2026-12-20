import FFT from 'fft.js';
import type { Finding } from './align';

// Research features only. CTC spikes give approximate anchors, not phoneme boundaries.
// Never interpret a duration or band ratio as a verdict on a tajweed rule.
const fft = new FFT(512);
const window = Float32Array.from(
  { length: 400 },
  (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / 399),
);
function describe(pcm: Float32Array, start: number, end: number) {
  const signal = new Float32Array(512),
    bins = fft.createComplexArray();
  let energy = 0,
    nasal = 0,
    high = 0,
    rise = 0,
    last = 0,
    centroid = 0,
    voiced = 0;
  for (let t = start; t + 400 <= end; t += 160) {
    let frame = 0;
    for (let j = 0; j < 400; j++) {
      signal[j] = pcm[t + j] * window[j];
      frame += pcm[t + j] ** 2;
    }
    const rms = Math.sqrt(frame / 400);
    rise = Math.max(rise, rms - last);
    last = rms;
    if (rms < 0.004) continue;
    voiced++;
    fft.realTransform(bins, signal);
    for (let k = 3; k < 257; k++) {
      const hz = (k * 16000) / 512;
      const power = bins[2 * k] ** 2 + bins[2 * k + 1] ** 2;
      energy += power;
      centroid += hz * power;
      if (hz >= 200 && hz <= 400) nasal += power;
      if (hz >= 3000) high += power;
    }
  }
  if (!energy) return;
  return {
    band200to400: nasal / energy,
    highBand: high / energy,
    centroidHz: centroid / energy,
    peakRise: rise,
    activeMs: 15 + 10 * voiced,
  };
}
export function acousticReview(rows: Finding[], pcm: Float32Array) {
  const measurements: Array<{
    rule: string;
    index: number;
    letterIndex: number;
    anchor: number;
    [metric: string]: number | string;
  }> = [];
  for (const r of rows) {
    if (r.kind !== 'match' || !r.heard || !r.expected) continue;
    const word = r.heard;
    const letters = r.expected.normalize('NFC').match(/[ء-غف-يٱ][^ء-غف-يٱ]*/g) || [];
    if (word.anchors && word.anchors.length !== letters.length) continue;
    letters.forEach((letter, i) => {
      const a = word.anchors?.[i] ?? 0;
      const b = word.anchors?.[i + 1] ?? word.end - word.start;
      const start = Math.max(0, Math.round((word.start + a - 0.04) * 16000));
      const end = Math.min(pcm.length, Math.round((word.start + b + 0.04) * 16000));
      const f = describe(pcm, start, end);
      if (!f) return;
      const base = { index: r.index, letterIndex: i, anchor: word.start + a };
      measurements.push({
        ...base,
        rule: 'articulation',
        centroidHz: f.centroidHz,
        highBand: f.highBand,
      });
      if (/[ٓآٰ]/.test(letter) || (/[َ]$/.test(letters[i - 1] || '') && letter === 'ا'))
        measurements.push({ ...base, rule: 'madd', activeMs: f.activeMs });
      if (/[نم]/.test(letter) && letter.includes('ّ'))
        measurements.push({
          ...base,
          rule: 'ghunna',
          band200to400: f.band200to400,
          activeMs: f.activeMs,
        });
      if (/[قطبجد][ْۡ]/.test(letter))
        measurements.push({ ...base, rule: 'qalqala', peakRise: f.peakRise, highBand: f.highBand });
    });
  }
  return measurements;
}
