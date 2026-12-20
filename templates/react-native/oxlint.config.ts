import { i18nextPreset } from '@brutalway/oxlint-config-i18next';
import { reactNativePreset } from '@brutalway/oxlint-config-react-native';
import { testingPreset } from '@brutalway/oxlint-config-testing';
import { typescriptPreset } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({
	extends: [typescriptPreset(), reactNativePreset, i18nextPreset, testingPreset],
	rules: {
		'no-restricted-imports': [
			'error',
			{
				patterns: [
					{
						regex: '^\\.\\.?/',
						message: 'No relative imports: use an alias (@/ or @test-support/).',
					},
				],
			},
		],
	},
	overrides: [
		{ files: ['scripts/**'], env: { node: true } },
		{ files: ['*.config.ts', 'scripts/**'], rules: { 'no-restricted-imports': 'off' } },
		{
			files: ['scripts/**'],
			rules: { 'no-console': 'off', 'fetch-placement/no-restricted-syntax': 'off' },
		},
	],
});
