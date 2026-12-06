import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { StructNode } from '#src/features/app/AppTypes.ts';
import { filterInactive } from '#src/features/app/lib/filterInactive.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewOf } from '#test/support/lib/viewOf.ts';

const GRAPH = syntheticGraph(
  ['main.ts', 'big/1.ts', 'big/2.ts', 'big/3.ts', 'open/x.ts', 'open/y.ts', 'other.ts', 'far.ts'],
  [
    ['main.ts', 'big/1.ts'],
    ['main.ts', 'open/x.ts'],
    ['open/x.ts', 'far.ts'],
  ],
);

const OVERRIDES = { expanded: new Set(['open']), collapsed: new Set(['big']) };

function keysOf(node: StructNode): string[] {
  if (node.kind === 'dir' && node.open) {
    return [node.key, ...node.children.flatMap(keysOf)];
  }
  return [node.key];
}

function nodeOf(node: StructNode, key: string): StructNode | undefined {
  if (node.key === key) {
    return node;
  }
  return node.kind === 'dir' && node.open
    ? node.children.map((child) => nodeOf(child, key)).find((found) => found !== undefined)
    : undefined;
}

describe('filterInactive', () => {
  it('filterInactive keeps the selected item and its direct neighbours', () => {
    const { structure, focus } = viewOf(GRAPH, { overrides: OVERRIDES, selected: 'f:0', depth: 1 });
    assert.ok(focus);
    const filtered = filterInactive(structure, focus);
    assert.deepEqual(keysOf(filtered.root), ['d:', 'd:big', 'd:open', 'f:4', 'f:0']);
    assert.deepEqual(
      [...filtered.leafOf].toSorted(([left], [right]) => left - right),
      [
        [0, 'f:0'],
        [1, 'd:big'],
        [2, 'd:big'],
        [3, 'd:big'],
        [4, 'f:4'],
      ],
    );
    assert.equal(filtered.leaves, 3);
  });

  it('filterInactive never changes open/collapsed decisions', () => {
    const { structure, focus } = viewOf(GRAPH, { overrides: OVERRIDES, selected: 'f:0', depth: 1 });
    assert.ok(focus);
    const filtered = filterInactive(structure, focus);
    assert.deepEqual(nodeOf(filtered.root, 'd:big'), nodeOf(structure.root, 'd:big'));
    const open = nodeOf(filtered.root, 'd:open');
    assert.ok(open?.kind === 'dir' && open.open);
  });

  it('removes boxes left empty and unreached outside items', () => {
    const graph = syntheticGraph(
      ['app/a.ts', 'app/b.ts', 'app/box/c.ts', 'app/box/d.ts', 'libs/x.ts'],
      [
        ['app/a.ts', 'app/b.ts'],
        ['app/box/c.ts', 'app/box/d.ts'],
        ['app/box/c.ts', 'libs/x.ts'],
      ],
    );
    const { structure, focus } = viewOf(graph, { cwd: 'app', selected: 'f:0', depth: 'all' });
    assert.ok(focus);
    const filtered = filterInactive(structure, focus);
    assert.deepEqual(keysOf(filtered.root), ['d:app', 'f:0', 'f:1']);
    assert.deepEqual(filtered.ext, []);
  });

  it('is the identity without a selection', () => {
    const { structure } = viewOf(GRAPH, { overrides: OVERRIDES });
    assert.equal(filterInactive(structure, null), structure);
  });
});
