import { reactPreset } from '@brutalway/oxlint-config-react';
import { vitestPreset } from '@brutalway/oxlint-config-vitest';
import { zustandPreset } from '@brutalway/oxlint-config-zustand';
import { defineConfig } from 'oxlint';
import type { OxlintConfig } from 'oxlint';

export const reactVitePreset: OxlintConfig = defineConfig({
	extends: [reactPreset, zustandPreset, vitestPreset],
	plugins: ['typescript', 'react', 'import', 'oxc', 'unicorn'],
	env: { browser: true, es2024: true },
	rules: {
		'no-restricted-imports': [
			'error',
			{
				patterns: [
					{
						regex: '^\\.\\.?/',
						message: 'Relative imports are not allowed: import through an alias.',
					},
				],
			},
		],
		'import/default': 'off',
		'import/no-unassigned-import': ['error', { allow: ['**/*.css'] }],
		'typescript/no-non-null-assertion': 'off',
		'unicorn/prefer-add-event-listener': 'off',
	},
	overrides: [{ files: ['test/e2e/**', '**/*.config.ts'], env: { node: true } }],
});
