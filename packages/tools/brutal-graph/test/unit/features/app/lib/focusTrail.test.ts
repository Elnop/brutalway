import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { focusTrail } from '#src/features/app/lib/focusTrail.ts';

describe('focusTrail', () => {
  it('shows the project and the view as one current crumb', () => {
    assert.deepEqual(focusTrail('demo', 'Cycles'), {
      crumbs: [{ path: '', label: 'demo › Cycles', current: true }],
    });
  });
});
