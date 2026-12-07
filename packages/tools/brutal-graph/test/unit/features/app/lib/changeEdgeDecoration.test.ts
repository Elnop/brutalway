import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { VisibleEdge } from '#src/features/app/AppTypes.ts';
import { changeEdgeDecoration } from '#src/features/app/lib/changeEdgeDecoration.ts';
import { changesModelOf } from '#test/support/lib/changesModelOf.ts';

const MODEL = changesModelOf();

function edgeOf(...graphEdges: number[]): VisibleEdge {
  return { a: 'x', b: 'y', n: graphEdges.length, graphEdges };
}

describe('changeEdgeDecoration', () => {
  it('draws an added import in the added color, and in a new cycle with the cycle mark', () => {
    assert.deepEqual(changeEdgeDecoration(MODEL, edgeOf(2)), { className: 'bg-edge-added' });
    assert.deepEqual(changeEdgeDecoration(MODEL, edgeOf(1)), {
      className: 'bg-edge-added bg-edge-new-cycle',
    });
  });

  it('draws a removed import as a ghost only when every import it groups was removed', () => {
    assert.deepEqual(changeEdgeDecoration(MODEL, edgeOf(3)), { className: 'bg-edge-removed' });
    assert.deepEqual(changeEdgeDecoration(MODEL, edgeOf(3, 4)), { className: 'bg-edge-removed' });
    assert.equal(changeEdgeDecoration(MODEL, edgeOf(3, 99)), null);
  });

  it('lets an added import win over a removed one in the same edge', () => {
    assert.deepEqual(changeEdgeDecoration(MODEL, edgeOf(3, 2)), { className: 'bg-edge-added' });
  });

  it('marks a kept import of a new cycle and leaves the others plain', () => {
    assert.deepEqual(changeEdgeDecoration(MODEL, edgeOf(0)), { className: 'bg-edge-new-cycle' });
    assert.equal(changeEdgeDecoration(MODEL, edgeOf()), null);
  });
});
