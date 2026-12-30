import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import { writeFileSync } from 'fs';
import { resolve } from 'path';
import { lightTokens } from './src/tokens/light.js';
import { makeLibraryCSS } from './src/tokens/css.js';

/**
 * Emits dist/index.css (`lucent-ui/styles`): the default light tokens, so
 * server-rendered markup is styled before LucentProvider runs. `:where()` keeps
 * specificity at zero, so the provider's tokens win regardless of load order.
 */
function baseStyles(): Plugin {
  return {
    name: 'lucent-base-styles',
    generateBundle(options) {
      if (options.format !== 'es') return;
      const source = `:where(html) { font-size: 14px; }\n${makeLibraryCSS(lightTokens, ':where(:root)')}\n`;
      this.emitFile({ type: 'asset', fileName: 'index.css', source });
    },
    // TypeScript 6+ needs a declaration for `import 'lucent-ui/styles'`. Written
    // last because vite-plugin-dts removes declarations it did not roll up.
    closeBundle: {
      order: 'post',
      sequential: true,
      handler() {
        writeFileSync(resolve(__dirname, 'dist/styles.d.ts'), 'export {};\n');
      },
    },
  };
}

export default defineConfig({
  publicDir: false,
  plugins: [
    react(),
    baseStyles(),
    dts({
      include: ['src'],
      outDir: 'dist',
      rollupTypes: true,
    }),
  ],
  build: {
    lib: {
      entry: {
        index: resolve(__dirname, 'src/index.ts'),
        devtools: resolve(__dirname, 'src/devtools/index.ts'),
      },
      name: 'LucentUI',
      formats: ['es', 'cjs'],
      fileName: (format, entryName) => `${entryName}.${format === 'es' ? 'js' : 'cjs'}`,
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime'],
      output: {
        // Lets React Server Component frameworks import the library directly.
        banner: "'use client';",
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react/jsx-runtime': 'jsxRuntime',
        },
        assetFileNames: (assetInfo) =>
          assetInfo.names?.[0] === 'style.css' ? 'index.css' : assetInfo.names?.[0] ?? 'asset',
      },
    },
    cssCodeSplit: false,
  },
});
