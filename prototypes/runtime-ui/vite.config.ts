import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { defineConfig } from 'vite';

// One self-contained HTML file: MCP hosts run it in a sandbox with no network.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  resolve: {
    alias: { 'lucent-ui': resolve(__dirname, '../../src/index.ts') },
    dedupe: ['react', 'react-dom'],
  },
  build: { rollupOptions: { input: resolve(__dirname, 'view.html') } },
});
