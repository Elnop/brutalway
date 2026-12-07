import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { loadGithubCommits } from '#src/features/github-source/lib/loadGithubCommits.ts';
import { fakeGithubFetch } from '#test/support/lib/fakeGithubFetch.ts';

const API = 'https://api.github.com/repos/o/r';

function entryOf(sha: string, parent: string | null, message: string, date: string) {
  return {
    sha,
    parents: parent === null ? [] : [{ sha: parent }],
    commit: { message, committer: { date } },
  };
}

const PAYLOAD = [
  entryOf('c3', 'c2', 'third\n\nbody', '2026-03-01T00:00:00Z'),
  entryOf('c2', 'c1', 'second', '2026-02-01T00:00:00Z'),
  entryOf('c1', null, 'first', '2026-01-01T00:00:00Z'),
];

describe('loadGithubCommits', () => {
  it('lists the commits of the default branch, newest first, with their first parent', async () => {
    const fake = fakeGithubFetch({ [`${API}/commits?per_page=100`]: { body: PAYLOAD } });
    const result = await loadGithubCommits({ owner: 'o', repo: 'r', from: null }, fake);
    assert.deepEqual(result, {
      commits: [
        { sha: 'c3', parent: 'c2', subject: 'third', date: '2026-03-01T00:00:00Z' },
        { sha: 'c2', parent: 'c1', subject: 'second', date: '2026-02-01T00:00:00Z' },
        { sha: 'c1', parent: null, subject: 'first', date: '2026-01-01T00:00:00Z' },
      ],
    });
  });

  it('starts from the given ref, encoded', async () => {
    const fake = fakeGithubFetch({
      [`${API}/commits?per_page=100&sha=feat%2Fx`]: { body: PAYLOAD.slice(1) },
    });
    const result = await loadGithubCommits({ owner: 'o', repo: 'r', from: 'feat/x' }, fake);
    assert.ok('commits' in result);
    assert.equal(result.commits[0]?.sha, 'c2');
  });

  it('reports an error from GitHub and an unexpected payload', async () => {
    const missing = fakeGithubFetch({});
    const absent = await loadGithubCommits({ owner: 'o', repo: 'r', from: null }, missing);
    assert.ok('error' in absent);
    assert.equal(absent.error.code, 'not-found');
    const odd = fakeGithubFetch({ [`${API}/commits?per_page=100`]: { body: { nope: 1 } } });
    const failed = await loadGithubCommits({ owner: 'o', repo: 'r', from: null }, odd);
    assert.ok('error' in failed);
    assert.equal(failed.error.code, 'network');
  });
});
