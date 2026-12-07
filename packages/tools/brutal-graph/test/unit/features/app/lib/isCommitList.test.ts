import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isCommitList } from '#src/features/app/lib/isCommitList.ts';

const COMMIT = { sha: 'a', parent: 'b', subject: 's', date: '2026-01-01' };

describe('isCommitList', () => {
  it('accepts a list of commits, the root one without parent included', () => {
    assert.equal(isCommitList([COMMIT, { ...COMMIT, parent: null }]), true);
    assert.equal(isCommitList([]), true);
  });

  it('rejects what is not a list or holds a malformed commit', () => {
    assert.equal(isCommitList({ error: 'x' }), false);
    assert.equal(isCommitList([COMMIT, 3]), false);
    assert.equal(isCommitList([{ ...COMMIT, sha: 1 }]), false);
    assert.equal(isCommitList([{ ...COMMIT, parent: undefined }]), false);
    assert.equal(isCommitList([{ ...COMMIT, subject: null }]), false);
    assert.equal(isCommitList([{ ...COMMIT, date: 5 }]), false);
  });
});
