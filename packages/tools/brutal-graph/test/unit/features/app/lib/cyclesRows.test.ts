import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cyclesRows } from '#src/features/app/lib/cyclesRows.ts';
import { cyclesModelOf } from '#test/support/lib/cyclesModelOf.ts';
import { monorepoGraph } from '#test/support/lib/monorepoGraph.ts';

describe('cyclesRows', () => {
  it('numbers each cycle with its label and file count', () => {
    const graph = monorepoGraph();
    const rows = cyclesRows(
      cyclesModelOf(graph, { anchor: null, selected: null, showTests: false }),
    );
    assert.deepEqual(rows, [
      { position: '1', label: 'src', value: '3 fichiers' },
      { position: '2', label: 'x.ts ↔ y.ts', value: '2 fichiers' },
    ]);
  });
});
