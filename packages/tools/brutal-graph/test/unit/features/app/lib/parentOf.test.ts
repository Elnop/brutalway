import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parentOf } from '#src/features/app/lib/parentOf.ts';

describe('parentOf', () => {
  it('drops the last segment and gives a root file the empty folder', () => {
    assert.equal(parentOf('a/b/c'), 'a/b');
    assert.equal(parentOf('a'), '');
  });
});
