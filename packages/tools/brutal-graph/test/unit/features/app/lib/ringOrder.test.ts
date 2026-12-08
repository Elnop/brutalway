import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ringOrder } from '#src/features/app/lib/ringOrder.ts';
import type { RingEdge } from '#src/features/app/AppTypes.ts';

function solid(from: number, to: number): RingEdge {
  return { from, to, style: 'solid', label: null };
}

function loopEdges(size: number): RingEdge[] {
  return Array.from({ length: size }, (_, index) => solid(index, (index + 1) % size));
}

describe('ringOrder', () => {
  it('follows a three-cycle from its first file', () => {
    assert.deepEqual(ringOrder([0, 1, 2], loopEdges(3)), [0, 1, 2]);
  });

  it('keeps five of six edges between neighbours when a chord is added', () => {
    const files = [0, 1, 2, 3, 4];
    const order = ringOrder(files, [...loopEdges(5), solid(0, 2)]);
    const neighbours = [...loopEdges(5), solid(0, 2)].filter((edge) => {
      const gap = Math.abs(order.indexOf(edge.from) - order.indexOf(edge.to));
      return gap === 1 || gap === order.length - 1;
    });
    assert.equal(neighbours.length, 5);
  });

  it('jumps to the smallest unvisited file when no successor is left', () => {
    assert.deepEqual(ringOrder([0, 1, 2], [solid(0, 1)]), [0, 1, 2]);
  });
});
