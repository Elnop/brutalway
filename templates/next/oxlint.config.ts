import { i18nextPreset } from '@brutalway/oxlint-config-i18next';
import { nextPreset } from '@brutalway/oxlint-config-next';
import { testingPreset } from '@brutalway/oxlint-config-testing';
import { typescriptPreset } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({
	extends: [typescriptPreset(), nextPreset, i18nextPreset, testingPreset],
	ignorePatterns: ['.next', 'next-env.d.ts'],
	rules: {
		'no-restricted-imports': [
			'error',
			{
				patterns: [
					{
						regex: '^\\.\\.?/',
						message: 'No relative imports: use an alias (@/, @test-support/ or @test-e2e/).',
					},
				],
			},
		],
	},
	overrides: [{ files: ['*.config.ts'], rules: { 'no-restricted-imports': 'off' } }],
});
