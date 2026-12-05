import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/checkRepo.ts'],
  format: 'esm',
  platform: 'node',
  fixedExtension: false,
  outDir: 'dist',
});
