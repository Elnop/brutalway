import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { cycleControls } from '#src/features/app/lib/cycleControls.ts';
import { cyclicGraph } from '#test/support/lib/cyclicGraph.ts';
import { layerContextOf } from '#test/support/lib/layerContextOf.ts';

const GRAPH = cyclicGraph(['a.ts'], [['a.ts', 'a.ts']]);

describe('cycleControls', () => {
  it('offers the option off, turning it on when changed', () => {
    const [control] = cycleControls(layerContextOf(GRAPH));
    assert.equal(control?.checked, false);
    assert.deepEqual(control?.action, { type: 'layerState', key: 'cycles.only', values: ['1'] });
  });

  it('offers the option on, turning it off when changed', () => {
    const [control] = cycleControls(
      layerContextOf(GRAPH, { layerState: { 'cycles.only': ['1'] } }),
    );
    assert.equal(control?.checked, true);
    assert.deepEqual(control?.action, { type: 'layerState', key: 'cycles.only', values: [] });
  });

  it('offers nothing for a graph without cycle', () => {
    const plain = cyclicGraph(['a.ts', 'b.ts'], [['a.ts', 'b.ts']]);
    assert.deepEqual(cycleControls(layerContextOf(plain)), []);
  });
});
