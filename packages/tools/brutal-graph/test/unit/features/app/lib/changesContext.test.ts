import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { changesContext } from '#src/features/app/lib/changesContext.ts';
import type { Comparison } from '#src/shared/graph-format/GraphTypes.ts';
import { comparisonOf } from '#test/support/lib/comparisonOf.ts';
import { BASE_STATE, HEAD_STATE } from '#test/support/lib/ChangesConfig.ts';

function withCommits(base: string | null, head: string | null): Comparison {
  const comparison = comparisonOf(BASE_STATE, HEAD_STATE);
  return {
    ...comparison,
    base: { ...comparison.base, repo: { ...comparison.base.repo, commit: base } },
    head: { ...comparison.head, repo: { ...comparison.head.repo, commit: head } },
  };
}

describe('changesContext', () => {
  it('names a pull request by its number', () => {
    const named = changesContext({ kind: 'pr', number: 12 }, withCommits('b'.repeat(40), 'c'));
    assert.equal(named, 'PR #12');
  });

  it('joins the short shas of the two sides', () => {
    const joined = changesContext(
      { kind: 'commit', sha: 'x' },
      withCommits('1234567890abcdef', 'fedcba0987654321'),
    );
    assert.equal(joined, '1234567..fedcba0');
  });

  it('calls a head without commit the working tree', () => {
    const tree = changesContext(
      { kind: 'worktree', base: 'HEAD' },
      withCommits('1234567890', null),
    );
    assert.equal(tree, '1234567..worktree');
  });
});
