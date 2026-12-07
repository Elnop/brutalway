import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { revisionOf } from '#src/features/app/lib/revisionOf.ts';
import { comparisonOf } from '#test/support/lib/comparisonOf.ts';
import { BASE_STATE, HEAD_STATE } from '#test/support/lib/ChangesConfig.ts';

const COMPARISON = {
  ...comparisonOf(BASE_STATE, HEAD_STATE),
};

describe('revisionOf', () => {
  it('reads a removed file at the base and any other file at the head', () => {
    const withCommits = {
      ...COMPARISON,
      base: { ...COMPARISON.base, repo: { ...COMPARISON.base.repo, commit: 'base1' } },
      head: { ...COMPARISON.head, repo: { ...COMPARISON.head.repo, commit: 'head1' } },
    };
    assert.equal(revisionOf(withCommits, 'gone.ts'), 'base1');
    assert.equal(revisionOf(withCommits, 'a.ts'), 'head1');
  });

  it('gives null for a head that is the working tree', () => {
    const worktree = {
      ...COMPARISON,
      head: { ...COMPARISON.head, repo: { ...COMPARISON.head.repo, commit: null } },
    };
    assert.equal(revisionOf(worktree, 'a.ts'), null);
  });
});
