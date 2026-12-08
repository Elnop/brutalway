import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotAction } from '#src/features/app/lib/hotAction.ts';
import { hotStart } from '#test/support/lib/hotStart.ts';

describe('hotAction', () => {
  it('turns the tests toggle into a tests event that flips the state', () => {
    assert.deepEqual(hotAction({ type: 'toggleTests' }, hotStart()), { type: 'tests', show: true });
    const shown = { ...hotStart(), showTests: true };
    assert.deepEqual(hotAction({ type: 'toggleTests' }, shown), { type: 'tests', show: false });
  });

  it('ignores every other action', () => {
    assert.equal(hotAction({ type: 'focusStep', file: 1 }, hotStart()), null);
  });
});
