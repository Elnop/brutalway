import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { clipEdge } from '#src/features/app/lib/clipEdge.ts';

describe('clipEdge', () => {
  it('clips a horizontal edge to the facing borders', () => {
    const edge = clipEdge({ x: 0, y: 0, w: 100, h: 40 }, { x: 300, y: 0, w: 100, h: 40 });
    assert.deepEqual(edge, { from: { x: 100, y: 20 }, to: { x: 300, y: 20 } });
  });

  it('clips a vertical edge to the facing borders', () => {
    const edge = clipEdge({ x: 0, y: 0, w: 100, h: 40 }, { x: 0, y: 200, w: 100, h: 40 });
    assert.deepEqual(edge, { from: { x: 50, y: 40 }, to: { x: 50, y: 200 } });
  });

  it('clips a diagonal edge on the top or bottom border when the slope is steep', () => {
    const edge = clipEdge({ x: 0, y: 0, w: 100, h: 40 }, { x: 100, y: 300, w: 100, h: 40 });
    assert.deepEqual(edge, {
      from: { x: 50 + 100 / 15, y: 40 },
      to: { x: 150 - 100 / 15, y: 300 },
    });
  });

  it('clips a diagonal edge on the side border when the slope is shallow', () => {
    const edge = clipEdge({ x: 0, y: 0, w: 100, h: 40 }, { x: 400, y: 100, w: 100, h: 40 });
    assert.deepEqual(edge, { from: { x: 100, y: 32.5 }, to: { x: 400, y: 107.5 } });
  });

  it('draws toward the left and upward as well', () => {
    const edge = clipEdge({ x: 300, y: 0, w: 100, h: 40 }, { x: 0, y: 0, w: 100, h: 40 });
    assert.deepEqual(edge, { from: { x: 300, y: 20 }, to: { x: 100, y: 20 } });
  });

  it('draws nothing when the rectangles overlap', () => {
    assert.equal(clipEdge({ x: 0, y: 0, w: 100, h: 40 }, { x: 50, y: 10, w: 100, h: 40 }), null);
  });

  it('draws nothing when one rectangle contains the other', () => {
    assert.equal(clipEdge({ x: 0, y: 0, w: 200, h: 200 }, { x: 50, y: 50, w: 40, h: 40 }), null);
  });

  it('draws nothing when the centres coincide', () => {
    assert.equal(clipEdge({ x: 0, y: 0, w: 100, h: 40 }, { x: 0, y: 0, w: 100, h: 40 }), null);
  });
});
