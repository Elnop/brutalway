import type { Answers, StackOption } from '#src/shared/features/stack/StackTypes.ts';
import { isChoice } from '#test-support/optionValues.ts';

function ruleSetOf(option: StackOption, answers: Answers) {
	const answer = answers[option.id];
	if (isChoice(option)) return option.values.find((value) => value.id === answer);
	return answer === true ? option : undefined;
}

export function satisfiesRules(options: StackOption[], answers: Answers): boolean {
	return options.every((option) => {
		const rules = ruleSetOf(option, answers);
		const requiresHold = Object.entries(rules?.requires ?? {}).every(
			([id, value]) => answers[id] === undefined || answers[id] === value,
		);
		const conflictsHold = Object.entries(rules?.conflicts ?? {}).every(
			([id, value]) => answers[id] !== value,
		);
		return requiresHold && conflictsHold;
	});
}
