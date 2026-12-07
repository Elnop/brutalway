import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { fetchSource } from '#src/features/app/clients/GraphServerClient.ts';

const realFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = realFetch;
});

describe('fetchSource', () => {
  it('returns a French message instead of rejecting when the server is unreachable', async () => {
    globalThis.fetch = () => Promise.reject(new TypeError('Failed to fetch'));
    const text = await fetchSource('src/a.ts');
    assert.match(text ?? '', /^Serveur brutal-graph injoignable/u);
  });

  it('returns null when the server refuses the path', async () => {
    globalThis.fetch = () => Promise.resolve(new Response('', { status: 404 }));
    assert.equal(await fetchSource('src/a.ts'), null);
  });
});
