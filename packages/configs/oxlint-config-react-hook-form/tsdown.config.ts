import { defineConfig } from 'tsdown';

export default defineConfig({
	entry: ['src/reactHookFormPreset.ts', 'src/plugin.ts'],
	format: 'esm',
	platform: 'node',
	dts: true,
	fixedExtension: false,
	outDir: 'dist',
});
