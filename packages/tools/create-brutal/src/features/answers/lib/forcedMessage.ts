import { isChoice } from '#src/shared/features/stack/lib/optionValues.ts';
import type { AnswerValue, Blocker, StackOption } from '#src/shared/features/stack/StackTypes.ts';

function shownValue(option: StackOption, value: AnswerValue): string {
	if (typeof value === 'boolean') return value ? 'yes' : 'no';
	if (!isChoice(option)) return value;
	return option.values.find((candidate) => candidate.id === value)?.label ?? value;
}

function shownBlocker(blocker: Blocker, options: StackOption[]): string {
	const blocking = options.find((option) => option.id === blocker.id);
	const value =
		blocking === undefined ? String(blocker.value) : shownValue(blocking, blocker.value);
	return `${blocker.id} ${value}`;
}

function uniqueReasons(blockers: Blocker[], options: StackOption[]): string {
	return [...new Set(blockers.map((blocker) => shownBlocker(blocker, options)))].join(', ');
}

export function forcedMessage(
	option: StackOption,
	imposed: AnswerValue,
	blockers: Blocker[],
	options: StackOption[],
): string {
	const value = shownValue(option, imposed);
	return `${option.id} is set to ${value} because of ${uniqueReasons(blockers, options)}`;
}
