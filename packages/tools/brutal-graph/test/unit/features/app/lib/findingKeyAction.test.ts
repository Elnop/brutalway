import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { findingKeyAction } from '#src/features/app/lib/findingKeyAction.ts';

describe('findingKeyAction', () => {
  it('maps the arrows and j/k to previous and next', () => {
    assert.equal(findingKeyAction('ArrowLeft', false), 'previous');
    assert.equal(findingKeyAction('j', false), 'previous');
    assert.equal(findingKeyAction('ArrowRight', false), 'next');
    assert.equal(findingKeyAction('k', false), 'next');
  });

  it('maps Escape to clear', () => {
    assert.equal(findingKeyAction('Escape', false), 'clear');
  });

  it('ignores other keys', () => {
    assert.equal(findingKeyAction('a', false), null);
  });

  it('ignores every key while typing', () => {
    assert.equal(findingKeyAction('ArrowRight', true), null);
    assert.equal(findingKeyAction('Escape', true), null);
  });
});
