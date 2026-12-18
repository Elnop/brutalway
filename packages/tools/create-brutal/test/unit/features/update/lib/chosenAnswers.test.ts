import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { chosenAnswers } from '#src/features/update/lib/chosenAnswers.ts';
import type { StartState, UpdateArgs, UpdateTools } from '#src/features/update/UpdateTypes.ts';

const RECORDED = { example: true, ci: true };

const START: StartState = {
	state: {
		schemaVersion: 1,
		createBrutal: '0.1.0',
		stack: 'demo',
		projectName: 'demo',
		options: RECORDED,
	},
	attach: false,
};

const PLAIN: UpdateArgs = {
	to: undefined,
	from: undefined,
	stack: undefined,
	set: {},
	local: false,
	yes: false,
};

type Asked = { stack: string; recorded: unknown }[];

function toolsRecordingQuestions(asked: Asked): UpdateTools {
	return {
		version: '0.2.0',
		renderCurrent: async () => undefined,
		resolveOptions: async (_stack, given) => given,
		askChanges: async (stack, recorded) => {
			asked.push({ stack, recorded });
			return { ci: false };
		},
	};
}

function setTty(value: boolean | undefined): void {
	Object.defineProperty(process.stdin, 'isTTY', { value, configurable: true });
	Object.defineProperty(process.stdout, 'isTTY', { value, configurable: true });
}

describe('chosenAnswers', () => {
	let asked: Asked = [];

	beforeEach(() => {
		asked = [];
		setTty(true);
	});

	afterEach(() => setTty(undefined));

	it('asks what to change in a terminal when no flag decides it', async () => {
		const result = await chosenAnswers('update', PLAIN, START, toolsRecordingQuestions(asked));
		assert.deepStrictEqual(result, { ci: false });
		assert.deepStrictEqual(asked, [{ stack: 'demo', recorded: RECORDED }]);
	});

	it('keeps the flags when --to, --set or --yes is given', async () => {
		const tools = toolsRecordingQuestions(asked);
		for (const args of [
			{ ...PLAIN, to: '0.3.0' },
			{ ...PLAIN, set: { ci: true } },
			{ ...PLAIN, yes: true },
		]) {
			assert.deepStrictEqual(await chosenAnswers('update', args, START, tools), args.set);
		}
		assert.deepStrictEqual(asked, []);
	});

	it('does not ask outside a terminal, for check, or without a recorded state', async () => {
		const tools = toolsRecordingQuestions(asked);
		setTty(false);
		assert.deepStrictEqual(await chosenAnswers('update', PLAIN, START, tools), {});
		setTty(true);
		assert.deepStrictEqual(await chosenAnswers('check', PLAIN, START, tools), {});
		assert.deepStrictEqual(
			await chosenAnswers('update', PLAIN, { ...START, attach: true }, tools),
			{},
		);
		assert.deepStrictEqual(asked, []);
	});
});
