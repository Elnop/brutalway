import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readArgs } from '#src/features/answers/lib/readArgs.ts';
import type { Stack } from '#src/shared/features/stack/StackTypes.ts';

const STACK: Stack = {
	id: 'demo',
	label: 'Demo',
	directory: 'templates/demo',
	options: [
		{ id: 'example', message: 'example', default: true },
		{ id: 'swagger', message: 'swagger', default: true },
	],
	presets: {
		recommended: { example: true, swagger: true },
		minimal: { example: false, swagger: false },
		complete: { example: true, swagger: true },
	},
	changes: [],
	nextSteps: () => [],
};

describe('readArgs --preset', () => {
	it('reads the answers of a built-in preset for the stack, and flags override them', () => {
		const args = readArgs(['--preset', 'minimal', '--swagger'], STACK);
		assert.deepStrictEqual(args.options, { example: false, swagger: true });
		assert.strictEqual(args.preset, 'minimal');
	});

	it('leaves the answers empty until the stack is known', () => {
		assert.deepStrictEqual(readArgs(['--preset', 'complete'], undefined).options, {});
	});

	it('takes any other value for a JSON file path', () => {
		assert.throws(() => readArgs(['--preset', 'missing.json'], STACK), /ENOENT/u);
	});
});
