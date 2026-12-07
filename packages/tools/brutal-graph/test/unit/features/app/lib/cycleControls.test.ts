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

  it('offers nothing when the only cycles are in hidden tests', () => {
    const hidden = cyclicGraph(['a.ts', 'b.test.ts'], [['b.test.ts', 'b.test.ts']]);
    assert.deepEqual(cycleControls(layerContextOf(hidden, { hideTests: true })), []);
    assert.equal(cycleControls(layerContextOf(hidden, { hideTests: false })).length, 1);
  });

  it('keeps a selected folder that holds a visible cycle file and clears the others', () => {
    const graph = cyclicGraph(['a/x.ts', 'b/y.ts'], [['a/x.ts', 'a/x.ts']]);
    function clears(selected: string): boolean | undefined {
      const action = cycleControls(layerContextOf(graph, { selected }))[0]?.action;
      return action?.type === 'layerState' ? action.clearSelection : undefined;
    }
    assert.equal(clears('d:a'), false);
    assert.equal(clears('d:'), false);
    assert.equal(clears('d:b'), true);
  });

  it('offers nothing for a graph without cycle', () => {
    const plain = cyclicGraph(['a.ts', 'b.ts'], [['a.ts', 'b.ts']]);
    assert.deepEqual(cycleControls(layerContextOf(plain)), []);
  });
});
