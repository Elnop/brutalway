import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotListRows } from '#src/features/app/lib/hotListRows.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import { hotModelOf } from '#test/support/lib/hotModelOf.ts';
import { hotStart } from '#test/support/lib/hotStart.ts';
import { hubGraphOf } from '#test/support/lib/hubGraph.ts';

describe('hotListRows', () => {
  it('writes the position, the name, the folder and the value of each row', () => {
    const graph = hotGraph();
    const rows = hotListRows(graph, hotModelOf(graph, hotStart()).rows, 20);
    assert.deepEqual(rows, [
      { position: '1', label: 'a.ts', note: 'lib', value: '3' },
      { position: '2', label: 'b.ts', note: 'lib', value: '2' },
    ]);
  });

  it('shows only the asked number of rows', () => {
    const graph = hotGraph();
    assert.equal(hotListRows(graph, hotModelOf(graph, hotStart()).rows, 1).length, 1);
  });

  it('has no folder for a file at the root', () => {
    const graph = hubGraphOf(['main.ts']);
    const [row] = hotListRows(graph, hotModelOf(graph, hotStart()).rows, 20);
    assert.deepEqual(row, { position: '1', label: 'hub.ts', note: 'hub', value: '1' });
    const out = hotListRows(graph, hotModelOf(graph, { ...hotStart(), measure: 'out' }).rows, 20);
    assert.deepEqual(out[0], { position: '1', label: 'main.ts', value: '1' });
  });
});
