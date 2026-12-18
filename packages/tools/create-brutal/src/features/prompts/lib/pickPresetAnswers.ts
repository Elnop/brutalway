import { isCancel, select } from '@clack/prompts';
import { stopCancelled } from '#src/features/prompts/lib/stopCancelled.ts';
import type { Answers, PresetName, Stack } from '#src/shared/features/stack/StackTypes.ts';

const STEP_BY_STEP = 'step-by-step';

async function askPreset(): Promise<PresetName | undefined> {
	const value = await select<PresetName | typeof STEP_BY_STEP>({
		message: 'Answers',
		options: [
			{ value: 'recommended', label: 'Recommended', hint: 'the defaults of the stack' },
			{ value: 'minimal', label: 'Minimal', hint: 'no example, no extras, tests and CI kept' },
			{ value: 'complete', label: 'Complete', hint: 'every feature on' },
			{ value: STEP_BY_STEP, label: 'Step by step', hint: 'one question per option' },
		],
	});
	if (isCancel(value)) return stopCancelled();
	return value === STEP_BY_STEP ? undefined : value;
}

export async function pickPresetAnswers(
	givenPreset: string | undefined,
	yes: boolean,
	stack: Stack,
): Promise<Answers> {
	if (givenPreset !== undefined || yes) return {};
	const name = await askPreset();
	return name === undefined ? {} : stack.presets[name];
}
