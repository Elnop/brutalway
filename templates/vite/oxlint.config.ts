import { i18nextPreset } from '@brutalway/oxlint-config-i18next';
import { reactVitePreset } from '@brutalway/oxlint-config-react-vite';
import { testingPreset } from '@brutalway/oxlint-config-testing';
import { typescriptPreset } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({
	extends: [typescriptPreset(), reactVitePreset, i18nextPreset, testingPreset],
	ignorePatterns: ['dist'],
	overrides: [{ files: ['*.config.ts'], rules: { 'no-restricted-imports': 'off' } }],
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
});
