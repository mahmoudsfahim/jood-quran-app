// Local, opt-in evaluator. Never uploads or logs raw audio or transcripts.
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import * as ort from 'onnxruntime-web/wasm';
import { recognize } from '../src/recitation/inference';
import { transcribe } from '../src/recitation/client';
import { report, type Kind } from '../src/recitation/align';
import { acousticReview } from '../src/recitation/acoustics';
import hafs from '../src/recitation/hafs.json';

const [, , folder, manifest] = process.argv;
if (!manifest) throw Error('usage: npm run benchmark -- MODEL_DIR labeled.json');
interface Example {
  file: string;
  surah: number;
  ayah: number;
  group: string;
  errors: string[];
  reject?: boolean;
  cohort?: 'adult' | 'child' | 'synthetic';
  speakerId?: string;
}
const slow = process.env.SLOW_READING === '1';
const cases: Example[] = JSON.parse(readFileSync(manifest, 'utf8'));
const speakers = new Map<string, Set<string>>();
for (const c of cases) {
  if (c.cohort !== undefined) {
    if (!['adult', 'child', 'synthetic'].includes(c.cohort) || !c.speakerId?.trim())
      throw Error('Specify a cohort and anonymous speakerId');
    c.group = c.cohort + '/' + c.group;
    if (!speakers.has(c.group)) speakers.set(c.group, new Set());
    speakers.get(c.group)!.add(c.speakerId);
  }
  if (
    !hafs[c.surah - 1]?.[c.ayah - 1] ||
    !Array.isArray(c.errors) ||
    c.errors.some((x) => !/^(missing|extra|changed):[0-9]+$/.test(x)) ||
    (c.reject && c.errors.length)
  )
    throw Error('Invalid benchmark label');
}
ort.env.wasm.numThreads = 1;
const session = await ort.InferenceSession.create(
  new Uint8Array(readFileSync(resolve(folder, 'model_int8.onnx'))),
  { executionProviders: ['wasm'], enableCpuMemArena: false },
);
const filters = new Float32Array(Uint8Array.from(readFileSync(resolve(folder, 'fb.bin'))).buffer);
const flags: Kind[] = ['missing', 'changed', 'extra'];
const groups = new Map<
  string,
  {
    clean: number;
    cleanFlagged: number;
    cleanRejected: number;
    clips: number;
    abstentions: number;
    falseAccepts: number;
    tp: number;
    fp: number;
    fn: number;
  }
>();
for (const c of cases) {
  const stats = groups.get(c.group) ?? {
    clean: 0,
    cleanFlagged: 0,
    cleanRejected: 0,
    clips: 0,
    abstentions: 0,
    falseAccepts: 0,
    tp: 0,
    fp: 0,
    fn: 0,
  };
  groups.set(c.group, stats);
  const pcm = new Float32Array(Uint8Array.from(readFileSync(resolve(dirname(manifest), c.file))).buffer);
  const before = performance.now();
  const words = await transcribe(
    { run: (audio) => recognize(session, filters, audio!) },
    pcm,
    () => true,
    slow,
  );
  let result;
  try {
    result = report(hafs[c.surah - 1][c.ayah - 1], words);
  } catch (e) {
    if (!(e instanceof Error) || !/[ء-ي]/.test(e.message)) throw e;
  }
  const detected = (result || [])
    .filter((r) => flags.includes(r.kind))
    .map((r) => r.kind + ':' + r.index);
  stats.clips++;
  if (c.reject) {
    if (result) stats.falseAccepts++;
  } else {
    if (!c.errors.length) {
      stats.clean++;
      if (!result) stats.cleanRejected++;
      if (detected.length) stats.cleanFlagged++;
    }
    if (!result) stats.abstentions++;
    const remaining = [...c.errors];
    for (const event of detected) {
      const index = remaining.indexOf(event);
      if (index < 0) stats.fp++;
      else {
        remaining.splice(index, 1);
        stats.tp++;
      }
    }
    stats.fn += remaining.length;
  }
  console.log(
    JSON.stringify({
      group: c.group,
      clip: stats.clips,
      seconds: pcm.length / 16000,
      ms: Math.round(performance.now() - before),
      rejected: !result,
      detected,
      matched: result?.filter((r) => r.kind === 'match').length,
      acoustics: process.env.EXPERT_REVIEW && result ? acousticReview(result, pcm) : undefined,
    }),
  );
}
await session.release();
for (const [group, s] of groups)
  console.log(
    JSON.stringify({
      group,
      slow,
      speakers: speakers.get(group)?.size,
      ...s,
      precision: s.tp + s.fp ? s.tp / (s.tp + s.fp) : null,
      recall: s.tp + s.fn ? s.tp / (s.tp + s.fn) : null,
    }),
  );
