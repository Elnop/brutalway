import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pinchDistance, pinchedView, pinchMidpoint } from '#src/features/app/lib/pinchView.ts';

const START = {
  distance: 100,
  midpoint: { x: 200, y: 100 },
  view: { zoom: 1, panX: 10, panY: 20 },
};

describe('pinchView', () => {
  it('measures the distance and the midpoint of two touches', () => {
    assert.equal(pinchDistance({ x: 0, y: 0 }, { x: 3, y: 4 }), 5);
    assert.deepEqual(pinchMidpoint({ x: 0, y: 10 }, { x: 4, y: 20 }), { x: 2, y: 15 });
  });

  it('scales the zoom by the distance ratio around the midpoint', () => {
    const view = pinchedView(START, { distance: 200, midpoint: START.midpoint });
    assert.equal(view.zoom, 2);
    assert.equal((200 - view.panX) / view.zoom, (200 - START.view.panX) / START.view.zoom);
    assert.equal((100 - view.panY) / view.zoom, (100 - START.view.panY) / START.view.zoom);
  });

  it('pans with the midpoint when the fingers move together', () => {
    const view = pinchedView(START, { distance: 100, midpoint: { x: 230, y: 90 } });
    assert.deepEqual(view, { zoom: 1, panX: 40, panY: 10 });
  });

  it('clamps the zoom between 0.05 and 2.5', () => {
    assert.equal(pinchedView(START, { distance: 10000, midpoint: START.midpoint }).zoom, 2.5);
    assert.equal(pinchedView(START, { distance: 0.01, midpoint: START.midpoint }).zoom, 0.05);
  });

  it('keeps the view when the touches started at the same point', () => {
    const still = { ...START, distance: 0 };
    assert.deepEqual(pinchedView(still, { distance: 50, midpoint: START.midpoint }), START.view);
  });
});
