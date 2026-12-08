import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cyclesRows } from '#src/features/app/lib/cyclesRows.ts';
import { cyclesModelOf } from '#test/support/lib/cyclesModelOf.ts';
import { selfLoop } from '#test/support/lib/focusGraph.ts';
import { monorepoGraph } from '#test/support/lib/monorepoGraph.ts';

const STATE = { anchor: null, selected: null, showTests: false };

describe('cyclesRows', () => {
  it('numbers each cycle with its label and file count', () => {
    const rows = cyclesRows(cyclesModelOf(monorepoGraph(), STATE));
    assert.deepEqual(rows, [
      { position: '1', label: 'src', value: '3 fichiers' },
      { position: '2', label: 'x.ts ↔ y.ts', value: '2 fichiers' },
    ]);
  });

  it('says 1 fichier for a file importing itself', () => {
    const rows = cyclesRows(cyclesModelOf(selfLoop(), STATE));
    assert.equal(rows[0]?.value, '1 fichier');
  });
});
