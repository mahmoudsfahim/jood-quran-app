import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const base = 'http://127.0.0.1:' + (process.env.TEST_PORT || 8787) + '/api/v1/';
function post(path, body, headers = {}) {
  return fetch(base + path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/octet-stream',
      'X-Jood-Start': '112:1',
      'X-Jood-End': '112:1',
      ...headers,
    },
    body,
  });
}
test('online review validates input and rejects silence', async () => {
  assert.equal((await (await fetch(base + 'health')).json()).service, 'jood-v1');
  const quiet = new Float32Array(16000);
  assert.equal((await post('review', quiet, { Origin: 'https://example.invalid' })).status, 403);
  assert.equal((await post('review', quiet, { 'X-Jood-End': '999:2' })).status, 400);
  assert.equal((await post('review', quiet, { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await post('live', new Float32Array(17 * 16000))).status, 413);
  assert.equal((await post('review', quiet)).status, 422);
  quiet[0] = NaN;
  assert.equal((await post('review', quiet)).status, 400);
});
test('Al-Ikhlas 1 real audio fixture', { skip: !process.env.IKHLAS_PCM }, async () => {
  const audio = readFileSync(process.env.IKHLAS_PCM);
  const response = await post('review', audio);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal((await response.json()).rows.filter((row) => row.kind === 'match').length, 4);
  assert.ok((await (await post('search', audio)).json()).search.includes('112:1'));
  assert.deepEqual((await (await post('live', audio)).json()).live, [0, 1, 2, 3]);
});
