import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { exportFrame } from '#src/features/app/lib/exportFrame.ts';

const BOUNDS = { x: 100, y: 50, w: 800, h: 600 };
const VIEWPORT = { w: 1000, h: 500 };
const NO_LEGEND: never[] = [];

describe('exportFrame', () => {
  it('frames the viewport rectangle in scene coordinates', () => {
    const frame = exportFrame({
      framing: 'view',
      view: { zoom: 2, panX: -400, panY: -100 },
      viewport: VIEWPORT,
      bounds: BOUNDS,
      legend: NO_LEGEND,
    });
    assert.deepEqual(frame.window, { x: 200, y: 50, w: 500, h: 250 });
    assert.equal(frame.scale, 2);
    assert.deepEqual(frame.body, { x: 0, y: 44, w: 1000, h: 500 });
    assert.equal(frame.width, 1000);
    assert.equal(frame.height, 544);
  });

  it('frames the whole scene with a margin whatever the zoom', () => {
    const frame = exportFrame({
      framing: 'all',
      view: { zoom: 0.1, panX: 7, panY: 9 },
      viewport: VIEWPORT,
      bounds: BOUNDS,
      legend: NO_LEGEND,
    });
    assert.deepEqual(frame.window, { x: 76, y: 26, w: 848, h: 648 });
    assert.equal(frame.scale, 1);
    assert.equal(frame.width, 848);
    assert.equal(frame.height, 44 + 648);
  });

  it('widens a narrow image so the title and legend fit', () => {
    const frame = exportFrame({
      framing: 'view',
      view: { zoom: 1, panX: 0, panY: 0 },
      viewport: { w: 100, h: 100 },
      bounds: BOUNDS,
      legend: NO_LEGEND,
    });
    assert.equal(frame.width, 360);
    assert.equal(frame.body.w, 100);
  });

  it('adds the legend below the drawing', () => {
    const frame = exportFrame({
      framing: 'all',
      view: { zoom: 1, panX: 0, panY: 0 },
      viewport: VIEWPORT,
      bounds: BOUNDS,
      legend: [{ labelWidth: 21, swatchWidth: 12 }],
    });
    assert.equal(frame.legendTop, 44 + 648);
    assert.equal(frame.height, 44 + 648 + frame.legend.height);
    assert.ok(frame.legend.height > 0);
  });
});
