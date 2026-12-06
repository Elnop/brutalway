import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fitView } from '#src/features/app/lib/fitView.ts';

const VIEWPORT = { w: 1200, h: 800 };
const INSETS = { top: 24, bottom: 152, left: 24, right: 24 };

describe('fitView', () => {
  it('fitView centres the target above the bottom inset', () => {
    const target = { x: 300, y: 500, w: 2000, h: 600 };
    const view = fitView(target, VIEWPORT, INSETS, [0.05, 2.5]);
    const left = view.panX + target.x * view.zoom;
    const top = view.panY + target.y * view.zoom;
    const right = left + target.w * view.zoom;
    const bottom = top + target.h * view.zoom;
    assert.ok(Math.abs((left + right) / 2 - (24 + (1200 - 48) / 2)) < 1e-6);
    assert.ok(Math.abs((top + bottom) / 2 - (24 + (800 - 24 - 152) / 2)) < 1e-6);
    assert.ok(bottom <= VIEWPORT.h - INSETS.bottom + 1e-6);
    assert.ok(left >= INSETS.left - 1e-6 && right <= VIEWPORT.w - INSETS.right + 1e-6);
  });

  it('fitView never zooms a small target past the fit cap', () => {
    const view = fitView({ x: 0, y: 0, w: 10, h: 10 }, VIEWPORT, INSETS, [0.05, 2.5]);
    assert.equal(view.zoom, 1.2);
  });

  it('fitView clamps the zoom to its range', () => {
    const huge = fitView({ x: 0, y: 0, w: 1e7, h: 1e7 }, VIEWPORT, INSETS, [0.05, 2.5]);
    assert.equal(huge.zoom, 0.05);
    const tight = fitView({ x: 0, y: 0, w: 10, h: 10 }, VIEWPORT, INSETS, [0.05, 0.5]);
    assert.equal(tight.zoom, 0.5);
  });
});
