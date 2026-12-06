import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { LiveView, View } from '#src/features/app/AppTypes.ts';
import { panControls } from '#src/features/app/lib/panControls.ts';

const INSETS = { top: 24, bottom: 100, left: 24, right: 24 };
const SIZE = { w: 800, h: 600 };

function liveAt(view: View): { live: LiveView; committed: View[] } {
  const committed: View[] = [];
  const live: LiveView = {
    view,
    timer: undefined,
    manual: false,
    setView: (next) => committed.push(next),
    viewport: { current: null },
    stage: { current: null },
  };
  return { live, committed };
}

describe('panControls', () => {
  it('zooms around the centre of the viewport and commits', () => {
    const { live, committed } = liveAt({ zoom: 1, panX: 0, panY: 0 });
    panControls(live, SIZE, INSETS).zoomBy(2);
    assert.deepEqual(committed, [{ zoom: 2, panX: -400, panY: -300 }]);
    assert.equal(live.manual, true);
  });

  it('fits a target above the measured insets', () => {
    const { live, committed } = liveAt({ zoom: 1, panX: 0, panY: 0 });
    const target = { x: 0, y: 0, w: 400, h: 300 };
    live.manual = true;
    panControls(live, SIZE, INSETS).fitTo(target);
    assert.equal(live.manual, false);
    assert.deepEqual(committed, [{ zoom: 1.2, panX: 160, panY: 82 }]);
  });
});
