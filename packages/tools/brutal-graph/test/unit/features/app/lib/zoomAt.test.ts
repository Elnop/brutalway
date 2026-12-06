import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { zoomAt } from '#src/features/app/lib/zoomAt.ts';

const VIEW = { zoom: 1, panX: 10, panY: 20 };

describe('zoomAt', () => {
  it('keeps the point under the cursor in place', () => {
    const view = zoomAt(VIEW, { x: 110, y: 70 }, 2);
    assert.deepEqual(view, { zoom: 2, panX: -90, panY: -30 });
    assert.equal((110 - view.panX) / view.zoom, (110 - VIEW.panX) / VIEW.zoom);
  });

  it('clamps the zoom between 0.05 and 2.5', () => {
    assert.equal(zoomAt(VIEW, { x: 0, y: 0 }, 10).zoom, 2.5);
    assert.equal(zoomAt(VIEW, { x: 0, y: 0 }, 0.001).zoom, 0.05);
  });
});
