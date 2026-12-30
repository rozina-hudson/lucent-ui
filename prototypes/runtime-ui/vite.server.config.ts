import { defineConfig } from 'vite';

export default defineConfig({
  build: { ssr: 'src/server.ts', emptyOutDir: false, target: 'node20' },
  ssr: { noExternal: true },
});
