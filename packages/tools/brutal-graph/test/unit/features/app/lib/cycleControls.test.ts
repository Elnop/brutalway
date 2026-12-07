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
    assert.deepEqual(control?.action, {
      type: 'layerState',
      key: 'cycles.only',
      values: ['1'],
      clearSelection: false,
    });
  });

  it('offers the option on, turning it off when changed', () => {
    const [control] = cycleControls(
      layerContextOf(GRAPH, { layerState: { 'cycles.only': ['1'] } }),
    );
    assert.equal(control?.checked, true);
    assert.deepEqual(control?.action, {
      type: 'layerState',
      key: 'cycles.only',
      values: [],
      clearSelection: false,
    });
  });

  it('clears the selection when enabling with a file outside any cycle selected', () => {
    const graph = cyclicGraph(['a.ts', 'b.ts'], [['a.ts', 'a.ts']]);
    const outside = cycleControls(layerContextOf(graph, { selected: 'f:1' }))[0];
    assert.deepEqual(outside?.action, {
      type: 'layerState',
      key: 'cycles.only',
      values: ['1'],
      clearSelection: true,
    });
    const inside = cycleControls(layerContextOf(graph, { selected: 'f:0' }))[0];
    assert.equal(inside?.action.type === 'layerState' && inside.action.clearSelection, false);
  });

  it('offers nothing for a graph without cycle', () => {
    const plain = cyclicGraph(['a.ts', 'b.ts'], [['a.ts', 'b.ts']]);
    assert.deepEqual(cycleControls(layerContextOf(plain)), []);
  });
});
