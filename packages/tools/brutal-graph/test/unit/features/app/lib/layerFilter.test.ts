import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { StructNode } from '#src/features/app/AppTypes.ts';
import { layerFilter } from '#src/features/app/lib/layerFilter.ts';
import { cyclesScope } from '#test/support/lib/cyclesScope.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';
import { layerHostOf } from '#test/support/lib/layerHostOf.ts';
import { viewOf } from '#test/support/lib/viewOf.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

const GRAPH = cyclicGraph(
  ['main.ts', 'loop/a.ts', 'loop/b.ts', 'calm/c.ts', 'calm/d.ts', 'open/e.ts', 'open/f.ts'],
  [
    ['main.ts', 'calm/c.ts'],
    ['loop/a.ts', 'loop/b.ts'],
    ['loop/b.ts', 'loop/a.ts'],
    ['open/e.ts', 'open/f.ts'],
    ['open/f.ts', 'open/e.ts'],
    ['calm/c.ts', 'open/e.ts'],
  ],
);

const OVERRIDES = { expanded: new Set(['open']), collapsed: new Set(['loop', 'calm']) };

function keysOf(node: StructNode): string[] {
  if (node.kind === 'dir' && node.open) {
    return [node.key, ...node.children.flatMap(keysOf)];
  }
  return [node.key];
}

function active(only: boolean) {
  const layerState = only ? { 'cycles.only': ['1'] } : {};
  return layerHostOf(GRAPH, viewStateOf({ layer: 'cycles', layerState }), cyclesScope()).active;
}

describe('layerFilter', () => {
  it('returns the structure itself while no filter applies', () => {
    const { structure } = viewOf(GRAPH, { overrides: OVERRIDES });
    assert.equal(layerFilter(structure, null, new Set()), structure);
    assert.equal(layerFilter(structure, active(false), new Set()), structure);
  });

  it('keeps the files in a cycle and the folders holding them', () => {
    const { structure } = viewOf(GRAPH, { overrides: OVERRIDES });
    const filtered = layerFilter(structure, active(true), new Set());
    assert.deepEqual(keysOf(filtered.root), ['d:', 'd:loop', 'd:open', 'f:5', 'f:6']);
    assert.deepEqual(
      [...filtered.leafOf].toSorted(([left], [right]) => left - right),
      [
        [1, 'd:loop'],
        [2, 'd:loop'],
        [5, 'f:5'],
        [6, 'f:6'],
      ],
    );
    assert.equal(filtered.leaves, 3);
  });

  it('keeps the files of the path although they are not in a cycle', () => {
    const { structure } = viewOf(GRAPH, { overrides: OVERRIDES });
    const filtered = layerFilter(structure, active(true), new Set(['f:0']));
    assert.deepEqual(keysOf(filtered.root), ['d:', 'd:loop', 'd:open', 'f:5', 'f:6', 'f:0']);
  });
});
