import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { CyclesState } from '#src/features/app/AppTypes.ts';
import { cyclesJump } from '#src/features/app/lib/cyclesJump.ts';
import { testOnly } from '#test/support/lib/focusGraph.ts';
import { cyclesModelOf } from '#test/support/lib/cyclesModelOf.ts';
import { monorepoGraph } from '#test/support/lib/monorepoGraph.ts';

const GRAPH = monorepoGraph();
const FIRST: CyclesState = { anchor: null, selected: null, showTests: false };

describe('cyclesJump', () => {
  it('opens the first member of the cycle without a selection', () => {
    assert.equal(
      cyclesJump(GRAPH, FIRST, cyclesModelOf(GRAPH, FIRST)),
      '#simple?sel=src/a%20b,c.ts&layer=cycles',
    );
  });

  it('opens the selected file', () => {
    const state = { ...FIRST, selected: 2 };
    assert.equal(
      cyclesJump(GRAPH, state, cyclesModelOf(GRAPH, state)),
      '#simple?sel=src/c.ts&layer=cycles',
    );
  });

  it('keeps the tests shown', () => {
    const state = { anchor: 6, selected: null, showTests: true };
    assert.equal(
      cyclesJump(GRAPH, state, cyclesModelOf(GRAPH, state)),
      '#simple?sel=pkg/s.ts&tests=1&layer=cycles',
    );
  });

  it('has nowhere to go without a cycle', () => {
    const graph = testOnly();
    assert.equal(cyclesJump(graph, FIRST, cyclesModelOf(graph, FIRST)), null);
  });
});
