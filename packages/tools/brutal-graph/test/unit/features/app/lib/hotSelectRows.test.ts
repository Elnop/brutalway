import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotSelectRows } from '#src/features/app/lib/hotSelectRows.ts';

describe('hotSelectRows', () => {
  it('folds the folder into the label', () => {
    const rows = [
      { position: '1', label: 'a.ts', note: 'lib', value: '3' },
      { position: '2', label: 'main.ts', value: '1' },
    ];
    assert.deepEqual(hotSelectRows(rows), [
      { position: '1', label: 'a.ts · lib', value: '3' },
      { position: '2', label: 'main.ts', value: '1' },
    ]);
  });
});
