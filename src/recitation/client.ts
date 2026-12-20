import { prepareReading } from './pauses';
import type { Word } from './speech';

export async function samples(blob: Blob) {
  const context = new OfflineAudioContext(1, 1, 16000);
  const buffer = await context.decodeAudioData(await blob.arrayBuffer());
  const pcm = buffer.getChannelData(0);
  if (!pcm.length || pcm.length > 361 * 16000) throw Error('تعذّر قراءة التسجيل. أعد تسجيل المقطع.');
  return pcm;
}

// Prefer a quiet boundary near 18 seconds so the encoder has bounded memory.
export async function transcribe(
  reader: { run: (audio: Float32Array) => Promise<Word[]> },
  input: Float32Array,
  valid: () => boolean,
  slow = false,
) {
  const prepared = slow ? prepareReading(input) : null;
  const pcm = prepared?.audio ?? input;
  const result: Word[] = [];
  let offset = 0;
  while (offset < pcm.length) {
    if (!valid()) throw Error('أُلغي التحليل.');
    let end = pcm.length;
    if (end - offset > 20 * 16000) {
      let best = Infinity;
      for (let t = offset + 15 * 16000; t < offset + 19 * 16000; t += 320) {
        let energy = 0;
        for (let i = t - 800; i < t + 800; i++) energy += pcm[i] * pcm[i];
        if (energy < best) {
          best = energy;
          end = t;
        }
      }
    }
    const words = await reader.run(pcm.slice(offset, end));
    for (const w of words)
      result.push({ ...w, start: w.start + offset / 16000, end: w.end + offset / 16000 });
    offset = end;
  }
  return prepared ? result.map(prepared.restore) : result;
}
