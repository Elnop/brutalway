import type { Resolution } from '#src/features/answers/CliTypes.ts';
import { forcedMessage } from '#src/features/answers/lib/forcedMessage.ts';
import { blockerOf } from '#src/shared/features/stack/lib/optionRules.ts';
import { candidateValues, withDefaultFrom } from '#src/shared/features/stack/lib/optionValues.ts';
import type {
	AnswerValue,
	Answers,
	Blocker,
	StackOption,
} from '#src/shared/features/stack/StackTypes.ts';

function blockersOfRefused(option: StackOption, options: StackOption[], known: Answers): Blocker[] {
	return candidateValues(option).flatMap((value) => {
		const blocker = blockerOf(option, value, options, known);
		return blocker === undefined ? [] : [blocker];
	});
}

export async function pickedAnswer(
	option: StackOption,
	known: Answers,
	resolution: Resolution,
): Promise<AnswerValue> {
	const allowed = candidateValues(option).filter(
		(value) => blockerOf(option, value, resolution.options, known) === undefined,
	);
	const withDefault = withDefaultFrom(option, known);
	const [first] = allowed;
	if (first === undefined) throw new Error(`No value of ${option.id} works with the other options`);
	if (allowed.length === 1) {
		const blockers = blockersOfRefused(option, resolution.options, known);
		resolution.notify?.(forcedMessage(option, first, blockers, resolution.options));
		return first;
	}
	if (resolution.ask === undefined) {
		return allowed.includes(withDefault.default) ? withDefault.default : first;
	}
	return resolution.ask(withDefault, allowed);
}
