import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { CyclesState } from '#src/features/app/AppTypes.ts';
import { cyclesState } from '#src/features/app/lib/cyclesState.ts';
import { monorepoGraph } from '#test/support/lib/monorepoGraph.ts';

const GRAPH = monorepoGraph();
const FIRST: CyclesState = { anchor: null, selected: null, showTests: false };
const LAST: CyclesState = { anchor: 3, selected: null, showTests: false };

describe('cyclesState', () => {
  it('wraps from the last cycle to the first', () => {
    assert.deepEqual(cyclesState(GRAPH, LAST, { type: 'step', by: 1 }), FIRST);
  });

  it('wraps from the first cycle to the last and clears the selection', () => {
    const selected = { ...FIRST, selected: 1 };
    assert.deepEqual(cyclesState(GRAPH, selected, { type: 'step', by: -1 }), LAST);
  });

  it('picks a cycle by index', () => {
    assert.deepEqual(cyclesState(GRAPH, FIRST, { type: 'pick', cycle: 1 }), LAST);
    assert.deepEqual(cyclesState(GRAPH, LAST, { type: 'pick', cycle: 0 }), FIRST);
  });

  it('keeps the anchor when selecting a file and clears with null', () => {
    const selected = cyclesState(GRAPH, LAST, { type: 'select', file: 4 });
    assert.deepEqual(selected, { ...LAST, selected: 4 });
    assert.deepEqual(cyclesState(GRAPH, selected, { type: 'select', file: null }), LAST);
  });

  it('resets an anchor that leaves every cycle when tests are hidden again', () => {
    const shown = cyclesState(GRAPH, FIRST, { type: 'tests', show: true });
    const onTestCycle = { ...shown, anchor: 6, selected: 7 };
    const hidden = cyclesState(GRAPH, onTestCycle, { type: 'tests', show: false });
    assert.deepEqual(hidden, FIRST);
  });

  it('keeps an anchor and a selection that stay in a cycle', () => {
    const kept = { anchor: 3, selected: 4, showTests: false };
    const shown = cyclesState(GRAPH, kept, { type: 'tests', show: true });
    assert.deepEqual(shown, { ...kept, showTests: true });
  });

  it('stays put when there is no cycle to step through', () => {
    const calm = monorepoGraph();
    const empty = { ...calm, edges: [] };
    assert.deepEqual(cyclesState(empty, FIRST, { type: 'step', by: 1 }), FIRST);
  });
});
