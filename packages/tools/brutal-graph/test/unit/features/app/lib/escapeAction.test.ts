import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { escapeAction } from '#src/features/app/lib/escapeAction.ts';

describe('escapeAction', () => {
  it('closes the settings panel on Escape', () => {
    assert.deepEqual(escapeAction('Escape'), { type: 'settings', open: false });
  });

  it('ignores any other key', () => {
    assert.equal(escapeAction('Enter'), null);
    assert.equal(escapeAction('a'), null);
  });
});
