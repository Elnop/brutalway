import { isCancel, log, multiselect, note } from '@clack/prompts';
import { askOption } from '#src/features/prompts/lib/askOption.ts';
import { stopCancelled } from '#src/features/prompts/lib/stopCancelled.ts';
import { allowedValues } from '#src/shared/features/stack/lib/optionRules.ts';
import { isChoice } from '#src/shared/features/stack/lib/optionValues.ts';
import type {
	AnswerValue,
	Answers,
	Stack,
	StackOption,
} from '#src/shared/features/stack/StackTypes.ts';

function shownAnswer(value: AnswerValue | undefined): string {
	if (typeof value === 'boolean') return value ? 'yes' : 'no';
	return value ?? 'unset';
}

function startingAt(option: StackOption, current: AnswerValue | undefined): StackOption {
	if (isChoice(option) && typeof current === 'string') return { ...option, default: current };
	if (!isChoice(option) && typeof current === 'boolean') return { ...option, default: current };
	return option;
}

async function pickIds(stack: Stack, recorded: Answers): Promise<string[]> {
	note(
		stack.options.map((option) => `${option.id}: ${shownAnswer(recorded[option.id])}`).join('\n'),
		'Recorded answers',
	);
	const ids = await multiselect({
		message: 'Which answers do you want to change? Select none for a plain update',
		required: false,
		options: stack.options.map((option) => ({
			value: option.id,
			label: `${option.id}: ${shownAnswer(recorded[option.id])}`,
		})),
	});
	return isCancel(ids) ? stopCancelled() : ids;
}

async function askChosen(
	option: StackOption,
	known: Answers,
	current: AnswerValue | undefined,
	stack: Stack,
): Promise<AnswerValue> {
	const allowed = allowedValues(option, stack.options, known);
	const [only] = allowed;
	if (only === undefined) throw new Error(`No value of ${option.id} works with the other answers`);
	if (allowed.length > 1) return askOption(startingAt(option, current), allowed);
	log.info(`${option.id} can only be ${shownAnswer(only)} with the other answers`);
	return only;
}

export async function askUpdateChanges(stack: Stack, recorded: Answers): Promise<Answers> {
	const ids = await pickIds(stack, recorded);
	const known = Object.fromEntries(Object.entries(recorded).filter(([id]) => !ids.includes(id)));
	for (const option of stack.options.filter((candidate) => ids.includes(candidate.id))) {
		known[option.id] = await askChosen(option, known, recorded[option.id], stack);
	}
	return Object.fromEntries(
		ids.flatMap((id) => (known[id] === recorded[id] ? [] : [[id, known[id]]])),
	);
}
