import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { focusInfoAction } from '#src/features/app/lib/focusInfoAction.ts';

describe('focusInfoAction', () => {
  it('selects a file in the drawing', () => {
    const intent = focusInfoAction({ type: 'revealFile', file: 4 }, (file) => file === 4);
    assert.deepEqual(intent, { kind: 'select', file: 4 });
  });

  it('opens the folder view for a file outside the drawing', () => {
    const intent = focusInfoAction({ type: 'revealFile', file: 4 }, () => false);
    assert.deepEqual(intent, { kind: 'folderView', file: 4 });
  });

  it('clears when the info panel closes', () => {
    const intent = focusInfoAction({ type: 'panel', side: 'info', open: false }, () => true);
    assert.deepEqual(intent, { kind: 'clear' });
  });

  it('ignores other actions', () => {
    const intent = focusInfoAction({ type: 'enter', key: 'f:1' }, () => true);
    assert.deepEqual(intent, { kind: 'none' });
  });

  it('ignores opening the info panel', () => {
    const intent = focusInfoAction({ type: 'panel', side: 'info', open: true }, () => true);
    assert.deepEqual(intent, { kind: 'none' });
  });

  it('ignores closing another panel', () => {
    const intent = focusInfoAction({ type: 'panel', side: 'tree', open: false }, () => true);
    assert.deepEqual(intent, { kind: 'none' });
  });
});
