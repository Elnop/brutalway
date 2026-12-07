import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: [{ find: /^@\//u, replacement: fileURLToPath(new URL('./src/', import.meta.url)) }],
  },
  optimizeDeps: {
    exclude: ['oxc-parser', '@oxc-parser/binding-wasm32-wasip1'],
  },
  build: { target: 'esnext' },
});
