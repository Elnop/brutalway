import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { allowedValues } from '#src/shared/features/stack/lib/optionRules.ts';
import type { StackOption } from '#src/shared/features/stack/StackTypes.ts';

const OPTIONS: StackOption[] = [
	{ id: 'example', message: 'example', default: true, requires: { store: true } },
	{ id: 'store', message: 'store', default: true },
	{
		id: 'ui',
		message: 'ui',
		default: 'none',
		values: [
			{ id: 'none', label: 'None' },
			{ id: 'shadcn', label: 'shadcn/ui', conflicts: { store: false } },
		],
	},
];

function optionOf(id: string): StackOption {
	const found = OPTIONS.find((option) => option.id === id);
	if (found === undefined) throw new Error(id);
	return found;
}

describe('allowedValues', () => {
	it('offers both values of a free toggle', () => {
		assert.deepStrictEqual(allowedValues(optionOf('store'), OPTIONS, {}), [true, false]);
	});

	it('drops a value that a requirement or a conflict of another answer rules out', () => {
		assert.deepStrictEqual(allowedValues(optionOf('example'), OPTIONS, { store: false }), [false]);
		assert.deepStrictEqual(allowedValues(optionOf('ui'), OPTIONS, { store: false }), ['none']);
	});

	it('ignores the current answer of the option itself', () => {
		assert.deepStrictEqual(allowedValues(optionOf('store'), OPTIONS, { store: false }), [
			true,
			false,
		]);
	});
});
