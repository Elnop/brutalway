import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { withTestsShown } from '#src/features/app/lib/withTestsShown.ts';

describe('withTestsShown', () => {
  it('adds tests=1 and keeps the rest of the link', () => {
    assert.equal(withTestsShown('#changes?commit=abc'), '#changes?commit=abc&tests=1');
  });
});
