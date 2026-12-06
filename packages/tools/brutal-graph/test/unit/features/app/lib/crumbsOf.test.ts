import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { crumbsOf } from '#src/features/app/lib/crumbsOf.ts';

describe('crumbsOf', () => {
  it('starts from the repository and marks the current folder', () => {
    assert.deepEqual(crumbsOf('a/b', 'repo'), [
      { path: '', label: 'repo', current: false },
      { path: 'a', label: 'a', current: false },
      { path: 'a/b', label: 'b', current: true },
    ]);
  });

  it('has the repository alone at the root', () => {
    assert.deepEqual(crumbsOf('', 'repo'), [{ path: '', label: 'repo', current: true }]);
  });
});
