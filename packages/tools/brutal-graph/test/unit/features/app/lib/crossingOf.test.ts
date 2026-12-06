import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { crossingOf } from '#src/features/app/lib/crossingOf.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

const GRAPH = syntheticGraph(
  ['apps/web/a.ts', 'libs/x.ts', 'apps/web/b.ts'],
  [
    ['apps/web/a.ts', 'libs/x.ts'],
    ['libs/x.ts', 'apps/web/a.ts'],
    ['apps/web/a.ts', 'apps/web/b.ts'],
  ],
);

function crossingAt(position: number) {
  const edge = GRAPH.edges[position];
  assert.ok(edge !== undefined);
  return crossingOf(GRAPH, 'apps/web', edge);
}

describe('crossingOf', () => {
  it('resolves the outside end of an outgoing edge to the out group', () => {
    assert.deepEqual(crossingAt(0), {
      file: 1,
      group: { kind: 'ext', key: 'o:libs', group: 'libs', side: 'out', isFile: false },
    });
  });

  it('resolves the outside end of an incoming edge to the in group', () => {
    assert.deepEqual(crossingAt(1), {
      file: 1,
      group: { kind: 'ext', key: 'i:libs', group: 'libs', side: 'in', isFile: false },
    });
  });

  it('returns null for an edge inside the folder', () => {
    assert.equal(crossingAt(2), null);
  });
});
