import { defineConfig } from 'tsdown';

export default defineConfig({
	entry: ['src/nodePreset.ts'],
	format: 'esm',
	platform: 'node',
	dts: true,
	fixedExtension: false,
	outDir: 'dist',
});
