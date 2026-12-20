import { availableParallelism } from 'node:os';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { needsCheck, secondPass } from './second-pass';
import type { Finding } from '../src/recitation/align';

// A single worker shares the server's one-review-at-a-time admission limit.
function launch(directory: string) {
  const child = spawn(process.env.JOOD_PYTHON || 'python3', ['backend/phonemes.py', directory], {
    stdio: ['pipe', 'pipe', 'inherit'],
    env: {
      ...process.env,
      HF_HUB_OFFLINE: '1',
      OMP_NUM_THREADS: '1',
      JOOD_PHONEMES_THREADS:
        process.env.JOOD_PHONEMES_THREADS || String(Math.min(2, availableParallelism())),
    },
  });
  const output = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
  let failed = false;
  function close() {
    failed = true;
    child.kill();
  }
  child.once('error', close);
  child.once('exit', () => {
    failed = true;
  });
  child.stdin.on('error', close);
  return {
    close,
    async read(pcm: Float32Array) {
      if (failed) throw Error('Worker not available');
      const timeout = setTimeout(close, 45000);
      try {
        const header = Buffer.alloc(4);
        header.writeUInt32LE(pcm.byteLength);
        child.stdin.write(header);
        child.stdin.write(Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength));
        const line = await output.next();
        if (failed || line.done) throw Error('No phoneme response');
        const value = JSON.parse(line.value);
        if (typeof value !== 'string') throw Error('Invalid response');
        return value;
      } finally {
        clearTimeout(timeout);
      }
    },
  };
}
let worker: ReturnType<typeof launch> | undefined;
let retryAt = 0;
export function preloadReviewer() {
  const dir = process.env.JOOD_PHONEMES_DIR;
  if (dir && process.env.JOOD_PHONEMES_PRELOAD === '1') worker ??= launch(dir);
}
export async function reviewGap(rows: Finding[], pcm: Float32Array) {
  const directory = process.env.JOOD_PHONEMES_DIR;
  if (!directory || pcm.length > 320000 || pcm.length < 4000 || !needsCheck(rows))
    return { rows, check: 'skipped' };
  if (Date.now() < retryAt) return { rows, check: 'unavailable' };
  try {
    worker ??= launch(directory);
    const revised = secondPass(rows, await worker.read(pcm));
    return { rows: revised, check: revised === rows ? 'unchanged' : 'revised' };
  } catch {
    worker?.close();
    worker = undefined;
    retryAt = Date.now() + 60000;
    console.warn('Phoneme check unavailable. Using primary results.');
    return { rows, check: 'unavailable' };
  }
}
