import { build } from 'esbuild';
import { copyFile, mkdir } from 'node:fs/promises';

const output = 'dist-server';
await mkdir(output, { recursive: true });
await build({
  entryPoints: ['backend/server.ts'],
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'node24',
  outfile: output + '/server.mjs',
  plugins: [
    {
      name: 'onnx-runtime',
      setup(builder) {
        builder.onResolve({ filter: /^onnxruntime-web\/wasm$/ }, () => ({
          path: './ort.wasm.bundle.min.mjs',
          external: true,
        }));
      },
    },
  ],
});
for (const file of [
  'ort.wasm.bundle.min.mjs',
  'ort-wasm-simd-threaded.mjs',
  'ort-wasm-simd-threaded.wasm',
]) {
  await copyFile('node_modules/onnxruntime-web/dist/' + file, output + '/' + file);
}
