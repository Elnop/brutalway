import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { noticeOf } from '#src/features/root/lib/noticeOf.ts';

describe('noticeOf', () => {
  it('names an unknown view', () => {
    const notice = noticeOf({ kind: 'unknown', id: 'changes' }, [], null);
    assert.deepEqual(notice?.items, ['changes']);
  });

  it('stays silent once the unknown view is dismissed', () => {
    assert.equal(noticeOf({ kind: 'unknown', id: 'changes' }, [], 'changes'), null);
  });

  it('lists ignored values', () => {
    const notice = noticeOf({ kind: 'landing' }, ['sel=gone.ts', 'depth=9'], null);
    assert.deepEqual(notice?.items, ['sel=gone.ts', 'depth=9']);
  });

  it('has nothing to say otherwise', () => {
    assert.equal(noticeOf({ kind: 'landing' }, [], null), null);
  });
});
