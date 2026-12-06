import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { LiveView, View } from '#src/features/app/AppTypes.ts';
import { showView } from '#src/features/app/lib/showView.ts';

type Recorded = { live: LiveView; styles: Map<string, string>; committed: View[] };

function recorded(): Recorded {
  const styles = new Map<string, string>();
  const committed: View[] = [];
  const element = {
    style: { setProperty: (name: string, value: string) => styles.set(name, value) },
  };
  const live: LiveView = {
    view: { zoom: 1, panX: 0, panY: 0 },
    timer: undefined,
    manual: false,
    setView: (view) => committed.push(view),
    viewport: { current: element },
    stage: { current: element },
  };
  return { live, styles, committed };
}

const VIEW = { zoom: 0.5, panX: 12, panY: -4 };

describe('showView', () => {
  it('writes the transform and the dot grid without committing during a drag', () => {
    const { live, styles, committed } = recorded();
    showView(live, VIEW, null);
    assert.equal(styles.get('transform'), 'translate(12px, -4px) scale(0.5)');
    assert.equal(styles.get('background-position'), '12px -4px');
    assert.equal(styles.get('background-size'), '9px 9px');
    assert.deepEqual(live.view, VIEW);
    assert.deepEqual(committed, []);
  });

  it('writes the DOM and commits at once with a zero delay', () => {
    const { live, styles, committed } = recorded();
    showView(live, VIEW, 0);
    assert.deepEqual(committed, [VIEW]);
    assert.equal(styles.get('transform'), 'translate(12px, -4px) scale(0.5)');
    assert.equal(styles.get('background-position'), '12px -4px');
  });

  it('commits the last view once the delay has passed without a new one', async () => {
    const { live, committed } = recorded();
    showView(live, { zoom: 2, panX: 0, panY: 0 }, 5);
    showView(live, VIEW, 5);
    await new Promise((resolve) => setTimeout(resolve, 30));
    assert.deepEqual(committed, [VIEW]);
  });
});
