import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { allStacks } from '#src/features/stacks/lib/allStacks.ts';
import { missingStackPaths } from '#test-support/missingStackPaths.ts';
import { satisfiesRules } from '#test-support/satisfiesRules.ts';
import { documentedRows, expectedRow } from '#test-support/optionsDoc.ts';
import { candidateValues, withDefaultFrom } from '#test-support/optionValues.ts';
import type {
	Answers,
	FileEdit,
	PresetName,
	Stack,
} from '#src/shared/features/stack/StackTypes.ts';

const stacks = allStacks();

const OPTIONS_DOC = 'docs/reference/options.md';
const REPOSITORY_ROOT = join(import.meta.dirname, ...Array<string>(8).fill('..'));
const PRESET_NAMES: PresetName[] = ['recommended', 'minimal', 'complete'];
const LEVEL_CHANGES_COUNT = 2;
const LEFT_TO_THE_USER = ['package-manager'];

function defaultsOf(stack: Stack, level: string): Answers {
	const answers: Answers = { level };
	for (const option of stack.options) {
		answers[option.id] ??= withDefaultFrom(option, answers).default;
	}
	return answers;
}

function withoutUserChoices(answers: Answers): Answers {
	return Object.fromEntries(
		Object.entries(answers).filter(([id]) => !LEFT_TO_THE_USER.includes(id)),
	);
}

function replaced(text: string, edit: FileEdit): string {
	assert.ok('replace' in edit, 'a level edit replaces text');
	assert.strictEqual(text.split(edit.replace).length - 1, 1, edit.replace);
	return text.replace(edit.replace, () => edit.with);
}

function editedFile(stack: Stack, file: string, level: string): string {
	const edits = stack.changes
		.slice(0, LEVEL_CHANGES_COUNT)
		.filter((change) => change.when['level'] === level)
		.flatMap((change) => change.edits ?? [])
		.filter((edit) => edit.file === file);
	const text = readFileSync(join(REPOSITORY_ROOT, stack.directory, file), 'utf8');
	return edits.reduce(replaced, text);
}

describe('the options page of each template', () => {
	for (const stack of stacks) {
		it(`lists the flag, values, default and incompatible flags of every ${stack.id} option`, () => {
			const text = readFileSync(join(REPOSITORY_ROOT, stack.directory, OPTIONS_DOC), 'utf8');
			assert.deepStrictEqual(
				documentedRows(text),
				stack.options.map((option) => expectedRow(option, stack.options)),
			);
		});
	}
});

describe('every stack', () => {
	for (const stack of stacks) {
		it(`finds every path that a ${stack.id} change removes, moves or edits in its template`, () => {
			assert.deepStrictEqual(missingStackPaths(stack, REPOSITORY_ROOT), []);
		});
	}
});

describe('the built-in presets', () => {
	for (const name of PRESET_NAMES) {
		for (const stack of stacks) {
			const answers = stack.presets[name];

			it(`${name} sets every ${stack.id} option except the ones left to the user, once`, () => {
				const expected = stack.options
					.map((option) => option.id)
					.filter((id) => !LEFT_TO_THE_USER.includes(id));
				assert.deepStrictEqual(Object.keys(answers).toSorted(), expected.toSorted());
			});

			it(`${name} gives ${stack.id} values its options accept, without breaking a rule`, () => {
				for (const option of stack.options) {
					const value = answers[option.id];
					if (value === undefined) continue;
					assert.ok(candidateValues(option).includes(value), `${option.id} = ${String(value)}`);
				}
				assert.ok(satisfiesRules(stack.options, answers));
			});
		}
	}

	for (const stack of stacks) {
		it(`recommended is the defaults of ${stack.id} at the brutal level`, () => {
			assert.deepStrictEqual(
				stack.presets.recommended,
				withoutUserChoices(defaultsOf(stack, 'brutal')),
			);
		});
	}
});

describe('the level changes', () => {
	for (const stack of stacks) {
		it(`write the rigorous level and its limits in the ${stack.id} template`, () => {
			const config = editedFile(stack, 'oxlint.config.ts', 'rigorous');
			const docs = editedFile(stack, 'docs/reference/verifications.md', 'rigorous');
			assert.match(config, /typescriptPreset\('rigorous'\)/u);
			assert.match(docs, /a function holds 50 lines at most/u);
			assert.match(docs, /a line holds 120 columns at most/u);
			assert.doesNotMatch(docs, /25 lines|100 columns/u);
		});

		it(`write the permissive level and drop the limits in the ${stack.id} template`, () => {
			const config = editedFile(stack, 'oxlint.config.ts', 'permissive');
			const docs = editedFile(stack, 'docs/reference/verifications.md', 'permissive');
			assert.match(config, /typescriptPreset\('permissive'\)/u);
			assert.doesNotMatch(docs, /a function holds|a line holds|a file holds|a file declares/u);
		});

		it(`leave the brutal ${stack.id} template as it is`, () => {
			assert.strictEqual(
				editedFile(stack, 'oxlint.config.ts', 'brutal'),
				readFileSync(join(REPOSITORY_ROOT, stack.directory, 'oxlint.config.ts'), 'utf8'),
			);
		});
	}
});
