import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { diffGraphs } from '#src/shared/graph-format/lib/diffGraphs.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';

const PATHS = ['a.ts', 'b.ts', 'c.ts'];

function withExternals(graph: Graph, ids: string[], uses: Array<[string, string]>): Graph {
  return {
    ...graph,
    externals: ids.map((id) => ({ id, kind: 'package', name: id.slice('package:'.length) })),
    externalEdges: uses.map(([path, id]) => ({
      from: graph.files.findIndex((file) => file.path === path),
      to: ids.indexOf(id),
      kind: 'static',
      locations: [{ line: 1, column: 1 }],
    })),
  };
}

describe('diffGraphs', () => {
  it('gives an empty diff for a graph compared with itself', () => {
    const graph = cyclicGraph(PATHS, [
      ['a.ts', 'b.ts'],
      ['b.ts', 'a.ts'],
    ]);
    const diff = diffGraphs(graph, graph);
    assert.deepEqual(diff.files, { added: [], removed: [], kept: 3, renamed: [], changed: [] });
    assert.deepEqual(diff.edges, { added: [], removed: [], kept: 2 });
    assert.deepEqual(diff.cycles, { appeared: [], disappeared: [] });
  });

  it('keeps the edges of a renamed file and its cycle', () => {
    const base = cyclicGraph(PATHS, [
      ['a.ts', 'b.ts'],
      ['b.ts', 'a.ts'],
    ]);
    const head = cyclicGraph(
      ['a.ts', 'z.ts', 'c.ts'],
      [
        ['a.ts', 'z.ts'],
        ['z.ts', 'a.ts'],
      ],
    );
    const renames = [{ from: 'b.ts', to: 'z.ts' }];
    const diff = diffGraphs(base, head, renames);
    assert.deepEqual(diff.files, {
      added: [],
      removed: [],
      kept: 3,
      renamed: renames,
      changed: [],
    });
    assert.deepEqual(diff.edges, { added: [], removed: [], kept: 2 });
    assert.deepEqual(diff.cycles, { appeared: [], disappeared: [] });
    const without = diffGraphs(base, head);
    assert.deepEqual(without.files.added, ['z.ts']);
    assert.deepEqual(without.files.removed, ['b.ts']);
    assert.equal(without.edges.added.length, 2);
    assert.equal(without.edges.removed.length, 2);
  });

  it('tells a cycle that changed its files from one that stayed', () => {
    const base = cyclicGraph(PATHS, [
      ['a.ts', 'b.ts'],
      ['b.ts', 'a.ts'],
    ]);
    const head = cyclicGraph(PATHS, [
      ['a.ts', 'b.ts'],
      ['b.ts', 'c.ts'],
      ['c.ts', 'a.ts'],
    ]);
    const diff = diffGraphs(base, head);
    assert.deepEqual(diff.cycles, {
      appeared: [{ files: ['a.ts', 'b.ts', 'c.ts'] }],
      disappeared: [{ files: ['a.ts', 'b.ts'] }],
    });
  });

  it('lists the externals and the external edges by id and path', () => {
    const base = withExternals(
      cyclicGraph(PATHS, []),
      ['package:x', 'package:y'],
      [
        ['a.ts', 'package:x'],
        ['b.ts', 'package:y'],
      ],
    );
    const head = withExternals(
      cyclicGraph(PATHS, []),
      ['package:x', 'package:z'],
      [
        ['a.ts', 'package:x'],
        ['c.ts', 'package:z'],
      ],
    );
    const diff = diffGraphs(base, head);
    assert.deepEqual(diff.externals, {
      added: [{ id: 'package:z', kind: 'package', name: 'z' }],
      removed: [{ id: 'package:y', kind: 'package', name: 'y' }],
    });
    assert.deepEqual(diff.externalEdges, {
      added: [{ path: 'c.ts', externalId: 'package:z', kind: 'static' }],
      removed: [{ path: 'b.ts', externalId: 'package:y', kind: 'static' }],
      kept: 1,
    });
  });

  it('lists the changed paths of kept files only, renamed ones included', () => {
    const base = cyclicGraph(PATHS, []);
    const head = cyclicGraph(['a.ts', 'z.ts', 'n.ts'], []);
    const diff = diffGraphs(
      base,
      head,
      [{ from: 'b.ts', to: 'z.ts' }],
      ['z.ts', 'a.ts', 'n.ts', 'a.ts', 'ghost.ts'],
    );
    assert.deepEqual(diff.files.changed, ['a.ts', 'z.ts']);
  });

  it('ignores a rename that matches neither graph and describes both sides', () => {
    const base = cyclicGraph(PATHS, []);
    const diff = diffGraphs(base, base, [{ from: 'none.ts', to: 'other.ts' }]);
    assert.deepEqual(diff.files.renamed, []);
    assert.equal(diff.diffFormatVersion, '1.0');
    assert.deepEqual(diff.base, base.repo);
    assert.deepEqual(diff.head, base.repo);
  });
});
