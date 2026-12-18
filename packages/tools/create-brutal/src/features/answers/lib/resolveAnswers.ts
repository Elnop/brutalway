import { pickedAnswer } from '#src/features/answers/lib/pickedAnswer.ts';
import type { AskOption, Notify, Resolution } from '#src/features/answers/CliTypes.ts';
import { flag } from '#src/features/answers/lib/flag.ts';
import { blockerOf } from '#src/shared/features/stack/lib/optionRules.ts';
import { candidateValues, isChoice } from '#src/shared/features/stack/lib/optionValues.ts';
import type { AnswerValue, Answers, StackOption } from '#src/shared/features/stack/StackTypes.ts';

function checkGiven(option: StackOption, value: AnswerValue): void {
	if (candidateValues(option).includes(value)) return;
	if (isChoice(option)) {
		const choices = option.values.map((candidate) => candidate.id).join(', ');
		throw new Error(`${option.id} has no value ${String(value)}. Choose one of: ${choices}`);
	}
	throw new Error(`${option.id} takes true or false, not ${JSON.stringify(value)}`);
}

function givenAnswer(
	option: StackOption,
	chosen: AnswerValue,
	options: StackOption[],
	known: Answers,
): AnswerValue {
	const blocker = blockerOf(option, chosen, options, known);
	if (blocker !== undefined) {
		throw new Error(
			`${flag(option.id, chosen)} cannot be used with ${flag(blocker.id, blocker.value)}`,
		);
	}
	return chosen;
}

function checkAllGiven(options: StackOption[], given: Answers): void {
	for (const option of options) {
		const value = given[option.id];
		if (value !== undefined) checkGiven(option, value);
	}
}

export async function resolveAnswers(
	options: StackOption[],
	given: Answers,
	ask: AskOption | undefined,
	notify?: Notify,
): Promise<Answers> {
	const resolution: Resolution = { options, ask, notify };
	checkAllGiven(options, given);
	const answers: Answers = {};
	for (const option of options) {
		const known = { ...given, ...answers };
		const chosen = given[option.id];
		answers[option.id] =
			chosen === undefined
				? await pickedAnswer(option, known, resolution)
				: givenAnswer(option, chosen, options, known);
	}
	return answers;
}
