import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pruneStructure } from '#src/features/app/lib/pruneStructure.ts';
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
});
