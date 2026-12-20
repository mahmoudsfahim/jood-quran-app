import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'offline-studio',
      apply: 'build',
      writeBundle(options, bundle) {
        // The first visit may finish before the SW controls JS and WASM requests.
        const path = resolve(options.dir!, 'sw.js');
        const assets = Object.keys(bundle)
          .filter((file) => /\.(js|css|wasm)$/.test(file))
          .map((file) => '/' + file);
        const version = createHash('sha256').update(JSON.stringify(assets)).digest('hex').slice(0, 12);
        writeFileSync(
          path,
          readFileSync(path, 'utf8')
            .replace('cache-v2', 'cache-' + version)
            .replace(
              'const PRECACHE_ASSETS = [',
              'const PRECACHE_ASSETS = [...' + JSON.stringify(assets) + ',',
            ),
        );
      },
    },
  ],
  worker: { format: 'es' },
  server: { port: 5173, host: true, proxy: { '/api/v1': 'http://127.0.0.1:8787' } },
  preview: { proxy: { '/api/v1': 'http://127.0.0.1:8787' } },
});
