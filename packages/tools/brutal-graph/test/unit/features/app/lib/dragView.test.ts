import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Drag } from '#src/features/app/AppTypes.ts';
import { draggedView, rebasedDrag } from '#src/features/app/lib/dragView.ts';

const DRAG: Drag = {
  x: 100,
  y: 50,
  from: { zoom: 1, panX: 10, panY: 20 },
  moved: true,
  pointer: 1,
};

describe('dragView', () => {
  it('pans the starting view by the pointer travel', () => {
    assert.deepEqual(draggedView(DRAG, { x: 130, y: 40 }), { zoom: 1, panX: 40, panY: 10 });
  });

  it('continues from a wheel zoom made during the drag', () => {
    const zoomed = { zoom: 2, panX: -50, panY: -30 };
    const rebased = rebasedDrag(DRAG, zoomed, { x: 130, y: 40 });
    assert.deepEqual(draggedView(rebased, { x: 140, y: 45 }), { zoom: 2, panX: -40, panY: -25 });
    assert.equal(rebased.pointer, 1);
    assert.equal(rebased.moved, true);
  });
});
