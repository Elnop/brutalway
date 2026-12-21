import { matchesGlob } from 'node:path';
import { nodePreset } from '@brutalway/oxlint-config-node';
import { nodeTestPreset } from '@brutalway/oxlint-config-node-test';
import { reactPreset } from '@brutalway/oxlint-config-react';
import { typescriptPreset } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

const REACT_ROOT = 'src/features/app';
const REACT_ENTRIES = ['uiMain.tsx'];

function inReactScope(pattern: string): string[] {
	if (!pattern.startsWith('**/')) {
		return [pattern];
	}
	const name = pattern.slice('**/'.length);
	const entries = REACT_ENTRIES.filter((entry) => matchesGlob(entry, name));
	return [`${REACT_ROOT}/${pattern}`, ...entries.map((entry) => `src/${entry}`)];
}

export default defineConfig({
	extends: [typescriptPreset(), nodePreset, nodeTestPreset],
	ignorePatterns: ['test/support/fixtures/**'],
	overrides: [
		{
			files: inReactScope('**/*'),
			plugins: reactPreset.plugins ?? [],
			jsPlugins: reactPreset.jsPlugins ?? [],
			env: reactPreset.env ?? {},
			rules: {
				...reactPreset.rules,
				'import/no-unassigned-import': ['error', { allow: ['**/*.css'] }],
			},
		},
		...(reactPreset.overrides ?? []).map((override) => ({
			...override,
			files: override.files.flatMap(inReactScope),
		})),
	],
});
