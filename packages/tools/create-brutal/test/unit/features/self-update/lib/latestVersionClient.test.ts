import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { latestVersionClient } from '#src/features/self-update/lib/latestVersionClient.ts';

describe('latestVersionClient', () => {
	function answer(body: unknown, status = 200): () => Promise<Response> {
		return async () => Response.json(body, { status });
	}

	it('reads the version of the latest dist-tag', async () => {
		assert.equal(await latestVersionClient({}, answer({ version: '0.25.4' })), '0.25.4');
	});

	it('queries the registry of npm_config_registry when set', async () => {
		const urls: string[] = [];
		await latestVersionClient({ npm_config_registry: 'https://mirror.test/' }, async (url) => {
			urls.push(url);
			return answer({ version: '1.0.0' })();
		});
		assert.deepEqual(urls, ['https://mirror.test/create-brutal/latest']);
	});

	it('is undefined on a network error, a bad status or a bad body', async () => {
		async function failing(): Promise<Response> {
			throw new Error('offline');
		}
		assert.equal(await latestVersionClient({}, failing), undefined);
		assert.equal(await latestVersionClient({}, answer({ version: '1.0.0' }, 500)), undefined);
		assert.equal(await latestVersionClient({}, answer({ name: 'create-brutal' })), undefined);
	});
});
