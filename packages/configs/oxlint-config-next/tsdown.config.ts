import { defineConfig } from 'tsdown';

export default defineConfig({
	entry: [
		'src/nextPreset.ts',
		'src/noServerFunctionsPreset.ts',
		'src/clientBoundaryPlugin.ts',
		'src/serverActionsPlugin.ts',
	],
	format: 'esm',
	platform: 'node',
	dts: true,
	fixedExtension: false,
	outDir: 'dist',
});
