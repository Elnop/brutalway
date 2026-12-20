import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { lintFixture } from '@brutalway/lint-utils/lintFixture';

function fixture(name: string): string {
	return fileURLToPath(new URL(`../../fixtures/${name}`, import.meta.url));
}

function diagnostics(name: string, folder: string): string[] {
	return lintFixture(fixture(name)).filter((line) => line.startsWith(folder));
}

describe('reactNativePreset', () => {
	it('takes styles from the theme and keeps them out of JSX', () => {
		assert.deepEqual(diagnostics('rules', 'src/features/'), [
			'src/features/hermes/sortItems.ts:9 hermes-builtins(no-restricted-syntax)',
			'src/features/hermes/sortItems.ts:10 hermes-builtins(no-restricted-syntax)',
			'src/features/hermes/sortItems.ts:11 hermes-builtins(no-restricted-syntax)',
			'src/features/i18n/I18nProvider.tsx:5 file-named-after-export(file-named-after-export)',
			'src/features/i18n/I18nProvider.tsx:5 import(no-default-export)',
			'src/features/profile/Avatar.test.tsx:5 jest(prefer-strict-equal)',
			'src/features/profile/Avatar.tsx:1 react-native(split-platform-components)',
			'src/features/profile/Avatar.tsx:8 react-native(no-single-element-style-arrays)',
			'src/features/profile/Avatar.tsx:9 theme-styles(no-restricted-syntax)',
			'src/features/profile/Avatar.tsx:10 react-native(no-raw-text)',
			'src/features/profile/Avatar.tsx:10 theme-styles(no-restricted-syntax)',
			'src/features/profile/Avatar.tsx:18 theme-styles(no-restricted-syntax)',
			'src/features/profile/Avatar.tsx:19 theme-styles(no-restricted-syntax)',
			'src/features/profile/Avatar.tsx:20 theme-colors(no-restricted-syntax)',
			'src/features/profile/Avatar.tsx:21 theme-colors(no-restricted-syntax)',
			'src/features/profile/Avatar.tsx:22 theme-styles(no-restricted-syntax)',
			'src/features/profile/Avatar.tsx:23 theme-styles(no-restricted-syntax)',
			'src/features/profile/Avatar.tsx:25 theme-styles(no-restricted-syntax)',
			'src/features/profile/Avatar.tsx:26 react-native(no-unused-styles)',
			'src/features/profile/saveProfile.ts:1 storage-placement(no-restricted-syntax)',
			'src/features/profile/ThemedCard.tsx:15 react-native(no-unused-styles)',
			'src/features/profile/Tint.tsx:8 theme-colors(no-restricted-syntax)',
			'src/features/profile/Tint.tsx:10 theme-colors(no-restricted-syntax)',
			'src/features/profile/Tint.tsx:11 theme-colors(no-restricted-syntax)',
			'src/features/profile/Tint.tsx:15 theme-colors(no-restricted-syntax)',
			'src/features/profile/Tint.tsx:22 theme-styles(no-restricted-syntax)',
		]);
	});

	it('forbids toSorted and Array.fromAsync, which Hermes lacks, not sort', () => {
		assert.deepEqual(diagnostics('rules', 'src/features/hermes/'), [
			'src/features/hermes/sortItems.ts:9 hermes-builtins(no-restricted-syntax)',
			'src/features/hermes/sortItems.ts:10 hermes-builtins(no-restricted-syntax)',
			'src/features/hermes/sortItems.ts:11 hermes-builtins(no-restricted-syntax)',
		]);
	});

	it('checks a route of src/app/ against the rules that are not about names or props', () => {
		assert.deepEqual(diagnostics('rules', 'src/app/'), [
			'src/app/todos.tsx:2 eslint(no-restricted-imports)',
			'src/app/todos.tsx:4 theme-colors(no-restricted-syntax)',
			'src/app/todos.tsx:4 theme-styles(no-restricted-syntax)',
			'src/app/todos.tsx:6 no-comments(disallowComments)',
			'src/app/todos.tsx:7 typescript(no-explicit-any)',
			'src/app/todos.tsx:8 eslint(no-nested-ternary)',
			'src/app/todos.tsx:9 eslint(no-console)',
			'src/app/todos.tsx:10 component-roles(no-restricted-syntax)',
			'src/app/todos.tsx:10 hermes-builtins(no-restricted-syntax)',
			'src/app/todos.tsx:12 react-native(no-raw-text)',
			'src/app/todos.tsx:12 theme-styles(no-restricted-syntax)',
		]);
	});

	it('accepts every file Expo Router names, with the exports it asks for', () => {
		assert.deepEqual(lintFixture(fixture('conventions')), []);
	});

	it('reserves the designSystemPrimitives components to the design system files', () => {
		assert.deepEqual(lintFixture(fixture('design-system')), [
			'src/features/feed/FeedTitle.tsx:1 design-system(no-restricted-syntax)',
		]);
	});
});
