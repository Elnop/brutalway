import { candidateValues, isChoice } from '#test-support/optionValues.ts';
import { satisfiesRules } from '#test-support/satisfiesRules.ts';
import type { AnswerValue, StackOption } from '#src/shared/features/stack/StackTypes.ts';

function shownValue(value: AnswerValue): string {
	if (typeof value === 'string') return `\`${value}\``;
	return value ? 'yes' : 'no';
}

function shownFlag(id: string, value: AnswerValue): string {
	if (typeof value === 'string') return `--${id} ${value}`;
	return value ? `--${id}` : `--no-${id}`;
}

function incompatibleFlags(option: StackOption, options: StackOption[]): string {
	return candidateValues(option)
		.flatMap((value) =>
			options
				.filter((other) => other.id !== option.id)
				.flatMap((other) =>
					candidateValues(other)
						.filter(
							(otherValue) =>
								!satisfiesRules(options, { [option.id]: value, [other.id]: otherValue }),
						)
						.map(
							(otherValue) =>
								`\`${shownFlag(option.id, value)}\` with \`${shownFlag(other.id, otherValue)}\``,
						),
				),
		)
		.join(', ');
}

export function expectedRow(option: StackOption, options: StackOption[]): string[] {
	return [
		isChoice(option) ? `\`--${option.id}\`` : `\`--[no-]${option.id}\``,
		candidateValues(option).map(shownValue).join(', '),
		shownValue(option.default),
		incompatibleFlags(option, options),
	];
}

export function documentedRows(text: string): string[][] {
	return text
		.split('\n')
		.filter((line) => line.startsWith('| `--'))
		.map((line) =>
			line
				.slice(1, -1)
				.split('|')
				.map((cell) => cell.trim()),
		);
}
