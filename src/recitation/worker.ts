import * as ort from 'onnxruntime-web/wasm';
import wasm from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';
import { loadModel } from './model';
import { recognize } from './inference';

ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = { wasm };
let session: ort.InferenceSession;
let filters: Float32Array;
self.onmessage = async ({ data: { id, pcm, download } }) => {
  const reply = (payload: object) => self.postMessage({ id, ...payload });
  try {
    if (!session) {
      const [fb, model] = await loadModel(download, (progress) => reply({ progress }));
      filters = new Float32Array(fb);
      session = await ort.InferenceSession.create(new Uint8Array(model), {
        executionProviders: ['wasm'],
        enableCpuMemArena: false,
      });
    }
    if (!pcm) return reply({ ready: true });
    reply({ words: await recognize(session, filters, pcm) });
  } catch (error) {
    reply({ error: String(error) });
  }
};
