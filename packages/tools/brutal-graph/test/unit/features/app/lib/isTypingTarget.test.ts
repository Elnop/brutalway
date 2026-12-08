import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isTypingTarget } from '#src/features/app/lib/isTypingTarget.ts';

function targetOf(tagName: string): EventTarget {
  return Object.assign(new EventTarget(), { tagName });
}

describe('isTypingTarget', () => {
  it('is true for an input, a select and a textarea', () => {
    assert.equal(isTypingTarget(targetOf('INPUT')), true);
    assert.equal(isTypingTarget(targetOf('select')), true);
    assert.equal(isTypingTarget(targetOf('TEXTAREA')), true);
  });

  it('is false for a button and for no target', () => {
    assert.equal(isTypingTarget(targetOf('BUTTON')), false);
    assert.equal(isTypingTarget(null), false);
  });
});
