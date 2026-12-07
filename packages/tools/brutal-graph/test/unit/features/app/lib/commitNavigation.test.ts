import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { commitNavigation } from '#src/features/app/lib/commitNavigation.ts';
import type { CommitInfo } from '#src/shared/graph-format/GraphTypes.ts';

function commit(sha: string, parent: string | null): CommitInfo {
  return { sha, parent, subject: sha, date: '2026-01-01T00:00:00Z' };
}

const COMMITS = [commit('c4', 'c3'), commit('c3', 'c2'), commit('c2', 'c1'), commit('c1', null)];

describe('commitNavigation', () => {
  it('walks to the older and the newer commit from a commit', () => {
    assert.deepEqual(commitNavigation(COMMITS, 'c3', 'commit'), { previous: 'c2', next: 'c4' });
  });

  it('has no newer commit at the tip, and no older one before the root commit', () => {
    assert.deepEqual(commitNavigation(COMMITS, 'c4', 'commit'), { previous: 'c3', next: null });
    assert.deepEqual(commitNavigation(COMMITS, 'c2', 'commit'), { previous: null, next: 'c3' });
  });

  it('treats the default source like the commit it shows', () => {
    assert.deepEqual(commitNavigation(COMMITS, 'c4', 'default'), { previous: 'c3', next: null });
  });

  it('goes from a pull request or a range to the commit of its head', () => {
    assert.deepEqual(commitNavigation(COMMITS, 'c3', 'pr'), { previous: 'c3', next: 'c4' });
    assert.deepEqual(commitNavigation(COMMITS, 'c3', 'commits'), { previous: 'c3', next: 'c4' });
  });

  it('goes from the working tree to the last commit', () => {
    assert.deepEqual(commitNavigation(COMMITS, null, 'default'), { previous: 'c4', next: null });
    assert.deepEqual(commitNavigation(COMMITS, null, 'worktree'), { previous: 'c4', next: null });
  });

  it('has nowhere to go when the commit is not in the list', () => {
    assert.deepEqual(commitNavigation(COMMITS, 'zzz', 'commit'), { previous: null, next: null });
    assert.deepEqual(commitNavigation([], null, 'default'), { previous: null, next: null });
  });
});
