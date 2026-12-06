import { defineConfig } from 'tsdown';

export default defineConfig([
  {
    entry: ['src/analyze.ts'],
    format: 'esm',
    platform: 'neutral',
    dts: true,
    fixedExtension: false,
    outDir: 'dist',
    deps: { neverBundle: ['react', 'react-dom', 'oxc-parser'] },
  },
  {
    entry: ['src/cli.ts'],
    format: 'esm',
    platform: 'node',
    dts: true,
    fixedExtension: false,
    outDir: 'dist',
    clean: false,
    deps: { neverBundle: ['react', 'react-dom', 'oxc-parser'] },
  },
  {
    entry: ['src/app.ts'],
    format: 'esm',
    platform: 'browser',
    dts: true,
    tsconfig: 'tsconfig.app.json',
    fixedExtension: false,
    outDir: 'dist',
    clean: false,
    deps: { neverBundle: [/^react(-dom)?(\/|$)/u] },
  },
]);
