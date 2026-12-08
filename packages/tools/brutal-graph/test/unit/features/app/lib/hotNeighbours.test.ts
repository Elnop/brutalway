import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Neighbour } from '#src/features/app/AppTypes.ts';
import { hotNeighbours } from '#src/features/app/lib/hotNeighbours.ts';
import type { Graph, ImportKind } from '#src/shared/graph-format/GraphTypes.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

function kindedGraph(kinds: ImportKind[]): Graph {
  const graph = syntheticGraph(
    ['x/centre.ts', 'x/other.ts'],
    kinds.map((): [string, string] => ['x/other.ts', 'x/centre.ts']),
  );
  return {
    ...graph,
    edges: graph.edges.map((edge, index) => ({ ...edge, kind: kinds[index] ?? 'static' })),
  };
}

function pathsOf(graph: Graph, neighbours: Neighbour[]): string[] {
  return neighbours.map((neighbour) => graph.files[neighbour.file]?.path ?? '');
}

describe('hotNeighbours', () => {
  it('marks a pair linked only by type imports as type only', () => {
    const { importers } = hotNeighbours(kindedGraph(['type', 'type']), 0, false);
    assert.deepEqual(importers, [{ file: 1, typeOnly: true }]);
  });

  it('does not mark a pair that also has a value import', () => {
    const { importers } = hotNeighbours(kindedGraph(['type', 'static']), 0, false);
    assert.deepEqual(importers, [{ file: 1, typeOnly: false }]);
  });

  it('lists distinct files sorted by path on each side', () => {
    const graph = hotGraph();
    const { importers, imports } = hotNeighbours(graph, 1, false);
    assert.deepEqual(pathsOf(graph, importers), [
      'app/main.ts',
      'lib/b.ts',
      'lib/c.test.ts',
      'ui/v.ts',
    ]);
    assert.deepEqual(imports, []);
  });

  it('leaves out hidden tests and reads the imports side', () => {
    const graph = hotGraph();
    assert.equal(
      pathsOf(graph, hotNeighbours(graph, 1, true).importers).includes('lib/c.test.ts'),
      false,
    );
    const imports = hotNeighbours(graph, 0, false).imports;
    assert.deepEqual(pathsOf(graph, imports), ['lib/a.ts', 'lib/b.ts']);
    assert.equal(imports[0]?.typeOnly, false);
  });

  it('lists a self importing file on neither side', () => {
    const graph = syntheticGraph(
      ['x/a.ts', 'x/b.ts'],
      [
        ['x/a.ts', 'x/a.ts'],
        ['x/b.ts', 'x/a.ts'],
      ],
    );
    const { importers, imports } = hotNeighbours(graph, 0, false);
    assert.deepEqual(importers, [{ file: 1, typeOnly: false }]);
    assert.deepEqual(imports, []);
  });

  it('lists nothing for a centre that is a hidden test', () => {
    const graph = syntheticGraph(
      ['x/a.test.ts', 'x/b.ts'],
      [
        ['x/b.ts', 'x/a.test.ts'],
        ['x/a.test.ts', 'x/b.ts'],
      ],
    );
    assert.deepEqual(hotNeighbours(graph, 0, true), { importers: [], imports: [] });
    assert.equal(hotNeighbours(graph, 0, false).importers.length, 1);
  });
});
