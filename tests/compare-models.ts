// Run each model separately. Audio and decoded text stay local.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { report, key, tokens } from '../src/recitation/align';
import { transcribe } from '../src/recitation/client';
import type { Word } from '../src/recitation/speech';
import hafs from '../src/recitation/hafs.json';
const [, , mode, model, manifest] = process.argv;
if (!['baseline', 'rnnt', 'ctc'].includes(mode) || !manifest)
  throw Error('Expected baseline|rnnt|ctc MODEL MANIFEST');
const cases = JSON.parse(readFileSync(manifest, 'utf8'));
let run: (pcm: Float32Array) => Promise<Word[]>;
let rss = 0,
  stop: () => void;
if (mode === 'baseline') {
  const ort = await import('onnxruntime-web/wasm');
  const { recognize } = await import('../src/recitation/inference');
  ort.env.wasm.numThreads = 1;
  const session = await ort.InferenceSession.create(
    new Uint8Array(readFileSync(resolve(model, 'model_int8.onnx'))),
    { executionProviders: ['wasm'], enableCpuMemArena: false },
  );
  const filters = new Float32Array(Uint8Array.from(readFileSync(resolve(model, 'fb.bin'))).buffer);
  run = (pcm) => recognize(session, filters, pcm);
  stop = () => session.release();
} else {
  const child = spawn('python3', ['tests/mohammed.py', model, mode], {
    stdio: ['pipe', 'pipe', 'inherit'],
  });
  const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  run = async (pcm) => {
    const header = Buffer.alloc(4);
    header.writeUInt32LE(pcm.byteLength);
    child.stdin.write(header);
    child.stdin.write(Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength));
    const line = await lines.next();
    if (line.done) throw Error('Inference process stopped');
    const resp = JSON.parse(line.value);
    rss = resp.rss;
    return resp.words;
  };
  stop = () => child.stdin.end();
}
try {
  for (const [i, c] of [cases[0], ...cases].entries()) {
    const pcm = new Float32Array(
      Uint8Array.from(readFileSync(resolve(dirname(manifest), c.file))).buffer,
    );
    const start = performance.now();
    const words = await transcribe({ run }, pcm, () => true, true);
    const ref = hafs[c.surah - 1][c.ayah - 1];
    function score(text: string, items: Word[]) {
      try {
        const rows = report(text, items);
        const flags = rows
          .filter((r) => ['missing', 'changed', 'extra'].includes(r.kind))
          .map((r) => r.kind + ':' + r.index);
        return { flags, rejected: false, matches: rows.filter((r) => r.kind === 'match').length };
      } catch (e) {
        if (!(e instanceof Error && /[ء-ي]/.test(e.message))) throw e;
        return { flags: [], matches: 0, rejected: true };
      }
    }
    const raw = score(ref, words);
    const ms = performance.now() - start;
    // Diagnostic only. Dotted ya following kasra in modern spelling.
    const variants = new Map(
      tokens(ref)
        .filter((t) => /ِى/.test(t))
        .map((t) => [key(t.replaceAll('ِى', 'ِي')), key(t)]),
    );
    const adjusted = score(
      ref,
      words.map((w) => ({ ...w, text: variants.get(key(w.text)) ?? w.text })),
    );
    if (i)
      console.log(
        JSON.stringify({
          file: c.file,
          mode,
          ...raw,
          adjusted,
          seconds: pcm.length / 16000,
          ms,
          rss: rss + process.resourceUsage().maxRSS,
        }),
      );
  }
} finally {
  stop();
}
