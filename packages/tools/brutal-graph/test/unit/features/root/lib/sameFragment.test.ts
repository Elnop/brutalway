import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { sameFragment } from '#src/features/root/lib/sameFragment.ts';

describe('sameFragment', () => {
  it('ignores the leading hash', () => {
    assert.equal(sameFragment('#simple?depth=3', 'simple?depth=3'), true);
  });

  it('treats the empty hash and a lone hash as the landing', () => {
    assert.equal(sameFragment('', '#'), true);
  });

  it('tells different fragments apart', () => {
    assert.equal(sameFragment('#simple', '#simple?depth=3'), false);
  });
});
