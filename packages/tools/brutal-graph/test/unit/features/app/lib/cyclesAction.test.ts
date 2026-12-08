import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { CyclesState } from '#src/features/app/AppTypes.ts';
import { cyclesAction } from '#src/features/app/lib/cyclesAction.ts';

const HIDDEN: CyclesState = { anchor: null, selected: null, showTests: false };

describe('cyclesAction', () => {
  it('maps the tests toggle to showing the tests', () => {
    assert.deepEqual(cyclesAction({ type: 'toggleTests' }, HIDDEN), { type: 'tests', show: true });
  });

  it('maps the tests toggle to hiding them once shown', () => {
    const shown = { ...HIDDEN, showTests: true };
    assert.deepEqual(cyclesAction({ type: 'toggleTests' }, shown), { type: 'tests', show: false });
  });

  it('ignores the other actions', () => {
    assert.equal(cyclesAction({ type: 'go', cwd: '' }, HIDDEN), null);
  });
});
