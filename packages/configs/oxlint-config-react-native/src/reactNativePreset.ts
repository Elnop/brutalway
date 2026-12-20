import { reactPreset } from '@brutalway/oxlint-config-react';
import { zustandPreset } from '@brutalway/oxlint-config-zustand';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'oxlint';
import type { OxlintConfig } from 'oxlint';
import { jestRules } from '#src/features/jest/JestConfig.ts';
import { hermesRules } from '#src/features/hermes/HermesConfig.ts';
import { reactNativePluginRules } from '#src/features/native-plugin/ReactNativePluginConfig.ts';
import { routerFilesOverrides } from '#src/features/router-files/RouterFilesConfig.ts';
import { storageOverrides, storageRules } from '#src/features/storage/StorageConfig.ts';
import { themeColorsRules } from '#src/features/theme-colors/configs/ThemeColorsConfig.ts';
import {
	themeStylesOverrides,
	themeStylesRules,
} from '#src/features/theme-styles/ThemeStylesConfig.ts';

export const reactNativePreset: OxlintConfig = defineConfig({
	extends: [reactPreset, zustandPreset],
	plugins: ['typescript', 'react', 'import', 'oxc', 'unicorn', 'jest'],
	jsPlugins: [
		{
			name: 'theme-styles',
			specifier: fileURLToPath(new URL('./themeStylesPlugin.js', import.meta.url)),
		},
		{
			name: 'theme-colors',
			specifier: fileURLToPath(new URL('./themeColorsPlugin.js', import.meta.url)),
		},
		{
			name: 'storage-placement',
			specifier: fileURLToPath(new URL('./storagePlacementPlugin.js', import.meta.url)),
		},
		{
			name: 'react-native',
			specifier: fileURLToPath(import.meta.resolve('eslint-plugin-react-native')),
		},
		{
			name: 'hermes-builtins',
			specifier: fileURLToPath(new URL('./hermesBuiltinsPlugin.js', import.meta.url)),
		},
	],
	env: { browser: true, es2024: true },
	ignorePatterns: ['.expo', 'android', 'ios', 'dist', 'expo-env.d.ts'],
	rules: {
		...themeStylesRules,
		...themeColorsRules,
		...storageRules,
		...reactNativePluginRules,
		...jestRules,
		...hermesRules,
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
		'typescript/no-non-null-assertion': 'off',
	},
	overrides: [
		...routerFilesOverrides,
		...themeStylesOverrides,
		...storageOverrides,
		{ files: ['**/*.config.ts', '**/*.config.js', 'jest.setup.ts'], env: { node: true } },
	],
});
