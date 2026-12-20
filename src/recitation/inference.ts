import * as ort from 'onnxruntime-web/wasm';
import { audible, features, decode } from './speech';
export async function recognize(
  session: ort.InferenceSession,
  filters: Float32Array,
  pcm: Float32Array,
) {
  if (!audible(pcm)) return [];
  const { frames, data } = features(pcm, filters);
  const result = await session.run({
    features: new ort.Tensor('float32', data, [1, 80, frames]),
    lengths: new ort.Tensor('int64', BigInt64Array.of(BigInt(frames)), [1]),
  });
  const words = decode(result.log_probs.data as Float32Array, Number(result.out_lengths.data[0]));
  Object.values(result).forEach((t) => t.dispose());
  return words;
}
