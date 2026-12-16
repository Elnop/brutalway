import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';
import { check, resolveConfig } from 'prettier';

const CLI = fileURLToPath(import.meta.resolve('#src/cli.ts'));
const LONG_NAME = 'my-very-long-project-name-for-testing-prettier';
const TEMPLATE_ROOT = join(
	import.meta.dirname,
	'..',
	'..',
	'..',
	'..',
	'..',
	'templates',
	'fastify',
);
const HTTP_SERVER = 'src/features/http-server/createHttpServer.ts';

describe('a fastify project without the example and with a long name', () => {
	for (const swagger of ['--swagger', '--no-swagger']) {
		it(`has a formatted server file, ${swagger}`, async () => {
			const cwd = mkdtempSync(join(tmpdir(), 'create-brutal-long-'));
			const result = spawnSync(
				process.execPath,
				[CLI, LONG_NAME, '--stack', 'fastify', '--no-example', swagger].concat([
					'--local',
					'--no-git',
					'--no-install',
					'--yes',
				]),
				{ cwd, encoding: 'utf8' },
			);
			assert.equal(result.status, 0, result.stderr);
			const file = join(cwd, LONG_NAME, HTTP_SERVER);
			const config = await resolveConfig(join(TEMPLATE_ROOT, HTTP_SERVER));
			assert.ok(await check(readFileSync(file, 'utf8'), { ...config, filepath: file }));
		});
	}
});
