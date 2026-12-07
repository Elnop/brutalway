import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { escapeTargetAction } from '#src/features/app/lib/escapeTargetAction.ts';

describe('escapeTargetAction', () => {
  it('only cancels the pick while picking', () => {
    assert.deepEqual(escapeTargetAction(true), { type: 'pick', open: false });
  });

  it('clears the target otherwise', () => {
    assert.deepEqual(escapeTargetAction(false), { type: 'target', file: null });
  });
});
