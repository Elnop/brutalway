import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { StructNode } from '#src/features/app/AppTypes.ts';
import { withoutInactive } from '#src/features/app/lib/withoutInactive.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewOf } from '#test/support/lib/viewOf.ts';

const GRAPH = syntheticGraph(
  ['main.ts', 'ui/a.ts', 'ui/b.ts', 'lib/c.ts', 'lib/d.ts', 'far/e.ts'],
  [['main.ts', 'ui/a.ts']],
);

const OVERRIDES = { expanded: new Set(['ui', 'lib']), collapsed: new Set(['far']) };

function keysOf(node: StructNode): string[] {
  if (node.kind === 'dir' && node.open) {
    return [node.key, ...node.children.flatMap(keysOf)];
  }
  return [node.key];
}

describe('withoutInactive', () => {
  const { structure, focus } = viewOf(GRAPH, { overrides: OVERRIDES, selected: 'f:1', depth: 1 });

  it('keeps only the changed files and their folders when it is given the changed keys', () => {
    const changed = new Set(['f:1', 'd:ui', 'd:far']);
    const shown = withoutInactive(structure, focus, changed, null);
    assert.deepEqual(keysOf(shown.root), ['d:', 'd:far', 'd:ui', 'f:1']);
    assert.deepEqual(
      [...shown.leafOf.keys()].toSorted((left, right) => left - right),
      [1, 5],
    );
  });

  it('empties the structure when nothing changed', () => {
    const shown = withoutInactive(structure, focus, new Set(), null);
    assert.deepEqual(keysOf(shown.root), ['d:']);
    assert.equal(shown.leaves, 0);
  });

  it('follows the focus when there are no changed keys', () => {
    const shown = withoutInactive(structure, focus, null, null);
    assert.deepEqual(keysOf(shown.root), ['d:', 'd:ui', 'f:1', 'f:0']);
  });

  it('keeps the selected file and the folder above it even when nothing changed', () => {
    const shown = withoutInactive(structure, focus, new Set(), 'f:3');
    assert.deepEqual(keysOf(shown.root), ['d:', 'd:lib', 'f:3']);
  });
});
