import assert from 'node:assert/strict';
import { join } from 'node:path';
import { describe, it } from 'node:test';
import { selfUpdate } from '#src/features/self-update/lib/selfUpdate.ts';
import type { SelfUpdateContext } from '#src/features/self-update/SelfUpdateTypes.ts';

const INSTALLED = join('home', '.npm', '_npx', 'abc', 'node_modules', 'create-brutal', 'dist');

const CONTEXT: SelfUpdateContext = {
	argv: ['my-app', '--stack', 'vite'],
	env: {},
	runningFrom: INSTALLED,
	version: '0.24.2',
};

function toolsFor(latest: string | undefined, exitCode: number | null = 0) {
	const calls = { announced: [] as string[], relaunched: [] as [string, string[]][] };
	return {
		calls,
		tools: {
			fetchLatest: async () => latest,
			announce: (message: string) => calls.announced.push(message),
			relaunch: (version: string, argv: string[]) => {
				calls.relaunched.push([version, argv]);
				return exitCode ?? undefined;
			},
		},
	};
}

describe('selfUpdate', () => {
	it('relaunches the latest version with the same arguments, returns its exit code', async () => {
		const { tools, calls } = toolsFor('0.25.4', 3);
		assert.equal(await selfUpdate(CONTEXT, tools), 3);
		assert.deepEqual(calls.relaunched, [['0.25.4', CONTEXT.argv]]);
		assert.equal(calls.announced.length, 1);
	});

	it('continues when the running version is the latest or newer', async () => {
		const { tools, calls } = toolsFor('0.24.2');
		assert.equal(await selfUpdate(CONTEXT, tools), undefined);
		assert.deepEqual(calls.relaunched, []);
	});

	it('continues when the lookup fails or the relaunch cannot start', async () => {
		assert.equal(await selfUpdate(CONTEXT, toolsFor(undefined).tools), undefined);
		assert.equal(await selfUpdate(CONTEXT, toolsFor('0.25.4', null).tools), undefined);
	});

	it('skips the lookup with the guard variable, --local, or outside node_modules', async () => {
		const skipped: SelfUpdateContext[] = [
			{ ...CONTEXT, env: { BRUTALWAY_SKIP_SELF_UPDATE: '1' } },
			{ ...CONTEXT, argv: [...CONTEXT.argv, '--local'] },
			{ ...CONTEXT, runningFrom: join('repo', 'packages', 'tools', 'create-brutal', 'dist') },
		];
		for (const context of skipped) {
			const { tools, calls } = toolsFor('0.25.4');
			assert.equal(await selfUpdate(context, tools), undefined);
			assert.deepEqual(calls.relaunched, []);
		}
	});
});
