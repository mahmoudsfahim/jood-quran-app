const revision = '8610befc93003013c54570f3c0b5319111dc0d35';
const base =
  'https://huggingface.co/mrmuminov/quran-fastconformer-ctc-ar/resolve/' + revision + '/onnx/';
const assets = [
  ['fb.bin', 'c945728a2dd8fd71de1febfa8698060aee309ba36890f1850f9662e1755861ef'],
  ['model_int8.onnx', 'acfecea696b8ab2e99cf40cd7463bc3a4e323a4771dd7e54db372d076d51a97c'],
];
const name = 'jood-ctc-' + revision;
export async function installed() {
  const cache = await caches.open(name);
  return (await cache.keys()).length === assets.length;
}
export async function loadModel(download: boolean, progress: (mb: number) => void) {
  const cache = await caches.open(name);
  const files: ArrayBuffer[] = [];
  let total = 0;
  for (const [file, digest] of assets) {
    const url = base + file;
    const cached = await cache.match(url);
    if (!cached && !download) throw Error('حمّل نموذج التسميع أولًا.');
    const response = cached || (await fetch(url, { credentials: 'omit' }));
    if (!response.ok || !response.body) throw Error('تعذّر تنزيل النموذج.');
    const reader = response.body.getReader();
    const bytes = new Uint8Array(file === 'fb.bin' ? 82240 : 173847393);
    let offset = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes.set(value, offset);
      offset += value.length;
      if (!cached) {
        total += value.length;
        progress(Math.floor(total / 1e6));
      }
    }
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    if (
      offset !== bytes.length ||
      Array.from(new Uint8Array(hash), (v) => v.toString(16).padStart(2, '0')).join('') !== digest
    ) {
      await cache.delete(url);
      throw Error('ملف النموذج غير سليم. أعد التنزيل.');
    }
    if (!cached) await cache.put(url, new Response(bytes));
    files.push(bytes.buffer);
  }
  return files;
}
