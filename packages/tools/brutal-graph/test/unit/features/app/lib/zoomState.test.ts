import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Focus, PanZoomControls } from '#src/features/app/AppTypes.ts';
import { zoomState } from '#src/features/app/lib/zoomState.ts';

const CONTROLS: PanZoomControls = { zoomBy: () => undefined, fitTo: () => undefined };
const SCENE = { items: [], byKey: new Map(), width: 300, height: 200 };
const FIT = { x: 10, y: 20, w: 100, h: 50 };
const FOCUS: Focus = {
  lit: new Set(),
  direct: new Set(),
  chain: new Set(),
  forward: 0,
  backward: 0,
  forwardCount: 0,
  backwardCount: 0,
};

describe('zoomState', () => {
  it('shows the zoom and targets the whole scene', () => {
    const zoom = zoomState(
      { focus: null, fit: FIT, scene: SCENE },
      { zoom: 0.5, panX: 0, panY: 0 },
      CONTROLS,
    );
    assert.equal(zoom.percent, '50 %');
    assert.equal(zoom.refocus, false);
    assert.deepEqual(zoom.whole, { x: 0, y: 0, w: 300, h: 200 });
  });

  it('offers to refocus on the fit target only with a selection', () => {
    const zoom = zoomState(
      { focus: FOCUS, fit: FIT, scene: SCENE },
      { zoom: 1, panX: 0, panY: 0 },
      CONTROLS,
    );
    assert.equal(zoom.refocus, true);
    assert.deepEqual(zoom.focus, FIT);
  });
});
