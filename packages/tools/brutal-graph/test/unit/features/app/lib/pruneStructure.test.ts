import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pruneStructure } from '#src/features/app/lib/pruneStructure.ts';
import { sampleExternalGraph } from '#test/support/lib/externalGraph.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewOf } from '#test/support/lib/viewOf.ts';

const GRAPH = syntheticGraph(['main.ts', 'a/x.ts', 'a/y.ts', 'b/z.ts'], [['main.ts', 'a/x.ts']]);

describe('pruneStructure', () => {
  it('drops the items a predicate refuses and the open folders left empty', () => {
    const { structure } = viewOf(GRAPH, {
      overrides: { expanded: new Set(['a', 'b']), collapsed: new Set() },
    });
    const pruned = pruneStructure(structure, (node) => node.key === 'f:1');
    assert.equal(pruned.root.children.length, 1);
    assert.deepEqual([...pruned.leafOf], [[1, 'f:1']]);
    assert.equal(pruned.leaves, 1);
  });

  it('drops the external nodes a predicate refuses', () => {
    const graph = sampleExternalGraph();
    const { structure } = viewOf(graph, { deps: ['package', 'http'] });
    const pruned = pruneStructure(
      structure,
      (node) => node.kind !== 'dep' || node.external.kind === 'http',
    );
    assert.deepEqual(
      pruned.deps.map((node) => node.key),
      ['x:http:api.github.com', 'x:http:/api', 'x:http:?'],
    );
  });

  it('keeps only the shown files among the users of an external', () => {
    const graph = sampleExternalGraph();
    const { structure } = viewOf(graph, { deps: ['package'] });
    const pruned = pruneStructure(structure, (node) => node.key !== 'f:1');
    assert.deepEqual(pruned.deps[0]?.files, [0, 2]);
    const none = pruneStructure(structure, (node) => node.kind === 'dep');
    assert.deepEqual(none.deps, []);
  });
});
