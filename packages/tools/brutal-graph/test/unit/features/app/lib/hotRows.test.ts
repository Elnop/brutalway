import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotRows, pageSize } from '#src/features/app/lib/hotRows.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';

describe('hotRows', () => {
  it('computes once per graph, tests visibility and measure', () => {
    const graph = hotGraph();
    const first = hotRows(graph, false, 'in');
    assert.equal(hotRows(graph, false, 'in'), first);
    assert.notEqual(hotRows(graph, true, 'in'), first);
    assert.notEqual(hotRows(graph, false, 'out'), first);
    assert.notEqual(hotRows(hotGraph(), false, 'in'), first);
  });

  it('ranks files by value then path and hides the tests on request', () => {
    const graph = hotGraph();
    const hidden = hotRows(graph, true, 'in');
    assert.equal(graph.files[hidden[0]?.file ?? -1]?.path, 'lib/a.ts');
    assert.equal(hidden[0]?.value, 3);
    assert.equal(hotRows(graph, false, 'in')[0]?.value, 4);
  });

  it('leaves out files whose value is 0', () => {
    const graph = hotGraph();
    const paths = hotRows(graph, false, 'in').map((row) => graph.files[row.file]?.path);
    assert.deepEqual(paths, ['lib/a.ts', 'lib/b.ts']);
  });

  it('sums both sides and breaks ties by path', () => {
    const graph = hotGraph();
    const rows = hotRows(graph, true, 'both');
    assert.deepEqual(
      rows.map((row) => [graph.files[row.file]?.path, row.value]),
      [
        ['lib/a.ts', 3],
        ['lib/b.ts', 3],
        ['app/main.ts', 2],
        ['ui/v.ts', 2],
      ],
    );
  });
});

describe('pageSize', () => {
  it('grows by whole pages until the position fits', () => {
    assert.equal(pageSize(20, 25), 40);
    assert.equal(pageSize(20, 3), 20);
    assert.equal(pageSize(20, 19), 20);
    assert.equal(pageSize(20, 20), 40);
    assert.equal(pageSize(0, 0), 20);
  });
});
