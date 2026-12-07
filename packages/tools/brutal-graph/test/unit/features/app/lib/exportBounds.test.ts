import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { exportBounds } from '#src/features/app/lib/exportBounds.ts';
import { exportScene } from '#test/support/lib/exportScene.ts';

describe('exportBounds', () => {
  it('encloses every box and node of the scene', () => {
    assert.deepEqual(exportBounds(exportScene().model), { x: 10, y: 20, w: 390, h: 240 });
  });

  it('falls back to the scene size when nothing is drawn', () => {
    const { model } = exportScene();
    assert.deepEqual(exportBounds({ ...model, boxes: [], nodes: [] }), {
      x: 0,
      y: 0,
      w: 500,
      h: 300,
    });
  });
});
