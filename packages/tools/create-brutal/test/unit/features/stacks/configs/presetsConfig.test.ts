import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { stacks } from '#src/features/stacks/configs/stacksConfig.ts';
import { satisfiesRules } from '#test-support/satisfiesRules.ts';
import { candidateValues, withDefaultFrom } from '#test-support/optionValues.ts';
import type { Answers, PresetName, Stack } from '#src/shared/features/stack/StackTypes.ts';

const PRESET_NAMES: PresetName[] = ['recommended', 'minimal', 'complete'];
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
