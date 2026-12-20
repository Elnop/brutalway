import { typescriptPreset } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({
	extends: [typescriptPreset()],
	plugins: ['typescript', 'import', 'oxc', 'unicorn', 'node'],
	env: { node: true, es2024: true },
	ignorePatterns: ['packages/**', 'templates/**', 'site/**', '**/dist/**'],
});
