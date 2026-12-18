import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { forcedMessage } from '#src/features/answers/lib/forcedMessage.ts';
import type { StackOption } from '#src/shared/features/stack/StackTypes.ts';

const STORE: StackOption = { id: 'store', message: 'store', default: true };
const EXAMPLE: StackOption = {
	id: 'example',
	message: 'example',
	default: true,
	requires: { store: true },
};
const UI: StackOption = {
	id: 'ui',
	message: 'ui',
	default: 'none',
	values: [
		{ id: 'none', label: 'None' },
		{ id: 'shadcn', label: 'shadcn/ui', requires: { styling: 'tailwind' } },
	],
};
const STYLING: StackOption = {
	id: 'styling',
	message: 'styling',
	default: 'css',
	values: [
		{ id: 'css', label: 'Plain CSS' },
		{ id: 'tailwind', label: 'Tailwind' },
	],
};

describe('forcedMessage', () => {
	it('names a toggle, its imposed value and the option that blocks the other one', () => {
		assert.strictEqual(
			forcedMessage(EXAMPLE, false, [{ id: 'store', value: false }], [EXAMPLE, STORE]),
			'example is set to no because of store no',
		);
	});

	it('shows the label of a choice value and of the blocking choice', () => {
		assert.strictEqual(
			forcedMessage(UI, 'none', [{ id: 'styling', value: 'css' }], [STYLING, UI]),
			'ui is set to None because of styling Plain CSS',
		);
	});

	it('lists each blocking option once', () => {
		const blocker = { id: 'store', value: false };
		assert.strictEqual(
			forcedMessage(EXAMPLE, false, [blocker, blocker], [EXAMPLE, STORE]),
			'example is set to no because of store no',
		);
	});
});
