import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseGithubPullUrl } from '#src/features/github-source/lib/parseGithubPullUrl.ts';

describe('parseGithubPullUrl', () => {
  it('reads a pull request address', () => {
    assert.deepEqual(parseGithubPullUrl('https://github.com/o/r/pull/12/files?x=1'), {
      owner: 'o',
      repo: 'r',
      number: 12,
    });
    assert.equal(parseGithubPullUrl('https://github.com/o/r'), null);
    assert.equal(parseGithubPullUrl('https://github.com/o/r/pull/abc'), null);
  });
});
