import type { Word } from './speech';

const rate = 16000;
const frame = 320;
// Keep 200 ms on either side of long, very quiet runs. Never edit the recording.
export function prepareReading(input: Float32Array) {
  const cuts: { at: number; removed: number }[] = [];
  let quiet = 0,
    removed = 0,
    peak = 0;
  for (let i = 0; i < input.length; i += frame) {
    let energy = 0;
    const end = Math.min(i + frame, input.length);
    for (let j = i; j < end; j++) {
      energy += input[j] * input[j];
      peak = Math.max(peak, Math.abs(input[j]));
    }
    if (energy < (end - i) * 0.001 ** 2) quiet += end - i;
    else {
      finish(i);
      quiet = 0;
    }
  }
  finish(input.length);
  function finish(end: number) {
    if (quiet < rate) return;
    cuts.push({ at: end - quiet + 10 * frame - removed, removed: quiet - 20 * frame });
    removed += quiet - 20 * frame;
  }
  const gain = peak >= 0.008 && peak < 0.12 ? Math.min(6, 0.12 / peak) : 1;
  if (!removed && gain === 1) return { audio: input, restore: (w: Word) => w };
  const audio = new Float32Array(input.length - removed);
  let shift = 0,
    k = 0;
  for (let i = 0; i < audio.length; i++) {
    if (k < cuts.length && i === cuts[k].at) shift += cuts[k++].removed;
    audio[i] = input[i + shift] * gain;
  }
  function original(time: number) {
    let samples = time * rate;
    for (const cut of cuts) {
      if (time * rate < cut.at) break;
      samples += cut.removed;
    }
    return Math.min(samples, input.length) / rate;
  }
  function restore(w: Word): Word {
    const start = original(w.start);
    return {
      ...w,
      start,
      end: original(w.end),
      anchors: w.anchors?.map((a) => original(w.start + a) - start),
    };
  }
  return { audio, restore };
}
