import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import {
  fetchCommits,
  fetchComparison,
  fetchComparisonOffer,
} from '#src/features/app/clients/ComparisonClient.ts';

const realFetch = globalThis.fetch;
const requested: string[] = [];

function reply(body: string, status = 200): void {
  globalThis.fetch = (input) => {
    requested.push(input instanceof Request ? input.url : input.toString());
    return Promise.resolve(new Response(body, { status }));
  };
}

afterEach(() => {
  globalThis.fetch = realFetch;
  requested.length = 0;
});

describe('fetchComparisonOffer', () => {
  it('is true when the server offers comparisons', async () => {
    reply('{"comparison":true}');
    assert.equal(await fetchComparisonOffer(), true);
  });

  it('is false when the server does not, refuses, or is unreachable', async () => {
    reply('{"comparison":false}');
    assert.equal(await fetchComparisonOffer(), false);
    reply('', 404);
    assert.equal(await fetchComparisonOffer(), false);
    globalThis.fetch = () => Promise.reject(new TypeError('Failed to fetch'));
    assert.equal(await fetchComparisonOffer(), false);
  });
});

describe('fetchComparison', () => {
  it('rejects with the server message', async () => {
    reply('{"error":"unknown ref \\"nope\\""}', 400);
    await assert.rejects(fetchComparison({ kind: 'commit', sha: 'nope' }), /unknown ref/u);
    assert.match(requested[0] ?? '', /^\/compare\?commit=nope$/u);
  });

  it('hands the abort signal to the request', async () => {
    let received: AbortSignal | null | undefined;
    globalThis.fetch = (_input, init) => {
      received = init?.signal;
      return Promise.reject(new TypeError('aborted'));
    };
    const controller = new AbortController();
    await assert.rejects(fetchComparison({ kind: 'default' }, { signal: controller.signal }));
    assert.equal(received, controller.signal);
  });

  it('rejects with a French message when the server is unreachable', async () => {
    globalThis.fetch = () => Promise.reject(new TypeError('Failed to fetch'));
    await assert.rejects(fetchComparison({ kind: 'default' }), /injoignable/u);
  });
});

describe('fetchCommits', () => {
  it('reads the commit list and sends the starting point', async () => {
    const commits = [{ sha: 'a', parent: null, subject: 'first', date: '2026-01-01' }];
    reply(JSON.stringify(commits));
    assert.deepEqual(await fetchCommits('abc'), commits);
    assert.equal(requested[0], '/commits?from=abc');
  });

  it('rejects an answer that is not a commit list', async () => {
    reply('{"error":"x"}', 500);
    await assert.rejects(fetchCommits(), /500/u);
  });
});
