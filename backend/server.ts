import { liveSnapshot } from '../src/recitation/live';
import { preloadReviewer, reviewGap } from './reviewer';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import * as ort from 'onnxruntime-web/wasm';
import { recognize } from '../src/recitation/inference';
import { transcribe } from '../src/recitation/client';
import { align, report } from '../src/recitation/align';
import { byId, passage, verses, voiceMatches, idOf, detectSwitch } from '../src/recitation/practice';

function asset(name: string, digest: string) {
  const bytes = readFileSync(resolve(process.env.MODEL_DIR || 'models', name));
  if (createHash('sha256').update(bytes).digest('hex') !== digest)
    throw Error('Invalid model asset: ' + name);
  return new Uint8Array(bytes);
}
ort.env.wasm.numThreads = 1;
const filters = new Float32Array(
  asset('fb.bin', 'c945728a2dd8fd71de1febfa8698060aee309ba36890f1850f9662e1755861ef').buffer,
);
const model = await ort.InferenceSession.create(
  asset('model_int8.onnx', 'acfecea696b8ab2e99cf40cd7463bc3a4e323a4771dd7e54db372d076d51a97c'),
  { executionProviders: ['wasm'], enableCpuMemArena: false },
);
const allowed = new Set(
  (
    process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173,http://127.0.0.1:4199'
  ).split(','),
);
preloadReviewer();
let active = false;
const server = createServer({ requestTimeout: 45000, headersTimeout: 10000 }, async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  const send = (code: number, body: unknown = {}) => {
    res.statusCode = code;
    res.end(JSON.stringify(body));
  };
  const origin = req.headers.origin;
  if (origin && !allowed.has(origin)) return send(403);
  if (origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader(
      'Access-Control-Allow-Headers',
      'Content-Type,X-Jood-Start,X-Jood-End,X-Jood-Slow,X-Jood-Index',
    );
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  }
  if (req.method === 'OPTIONS') return send(204);
  if (req.url === '/api/v1/health' && req.method === 'GET') return send(200, { service: 'jood-v1' });
  if (
    req.method !== 'POST' ||
    !['/api/v1/review', '/api/v1/live', '/api/v1/search'].includes(req.url || '')
  )
    return send(404);
  const live = req.url === '/api/v1/live',
    search = req.url === '/api/v1/search';
  if (req.headers['content-type'] !== 'application/octet-stream') return send(415);
  const size = Number(req.headers['content-length']);
  if (!Number.isInteger(size) || size < 640 || size % 4 || size > (live ? 16 : 361) * 64000)
    return send(413);
  const first = byId.get(String(req.headers['x-jood-start'])),
    last = byId.get(String(req.headers['x-jood-end']));
  if (first === undefined || last === undefined || last < first || last - first > 285) return send(400);
  const p = passage(verses.slice(first, last + 1));
  if (p.positions.length > 1500) return send(413);
  const start = Number(req.headers['x-jood-index'] || 0);
  if (!Number.isInteger(start) || start < 0 || start >= p.positions.length) return send(400);
  if (active) return send(429);
  active = true;
  try {
    const bytes = Buffer.alloc(size);
    let offset = 0;
    for await (const chunk of req) {
      if (offset + chunk.length > size) return send(413);
      bytes.set(chunk, offset);
      offset += chunk.length;
    }
    if (offset !== size) return send(400);
    const pcm = new Float32Array(bytes.buffer, bytes.byteOffset, size / 4);
    if (pcm.some((v) => !Number.isFinite(v) || Math.abs(v) > 4)) return send(400);
    const words = await transcribe(
      { run: (audio) => recognize(model, filters, audio) },
      pcm,
      () => !res.destroyed,
      !live && req.headers['x-jood-slow'] === '1',
    );
    if (search) return send(200, { search: voiceMatches(words).map(idOf) });
    if (live) {
      const span = p.positions
        .slice(start, start + 100)
        .map((x) => x.word)
        .join(' ');
      return send(200, liveSnapshot(align(span, words, true), start));
    }
    let rows;
    try {
      rows = report(p.text, words);
    } catch {
      return send(422);
    }
    const result =
      first === last && !res.destroyed ? await reviewGap(rows, pcm) : { rows, check: 'skipped' };
    const switches = detectSwitch(p, result.rows);
    send(200, { ...result, switches });
  } catch {
    if (!res.destroyed) send(500);
  } finally {
    active = false;
  }
});
server.listen(Number(process.env.PORT || 8787), process.env.HOST || '127.0.0.1', () =>
  console.log('Jood API ready'),
);
