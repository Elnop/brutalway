import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { CyclesState } from '#src/features/app/AppTypes.ts';
import { cyclesHeader } from '#src/features/app/lib/cyclesHeader.ts';
import { testOnly } from '#test/support/lib/focusGraph.ts';
import { cyclesModelOf } from '#test/support/lib/cyclesModelOf.ts';
import { monorepoGraph } from '#test/support/lib/monorepoGraph.ts';

const FIRST: CyclesState = { anchor: null, selected: null, showTests: false };

function textsOf(graph: ReturnType<typeof monorepoGraph>, state: CyclesState): string[] {
  const header = cyclesHeader(graph, state, cyclesModelOf(graph, state));
  return header.figures.map((figure) => `${figure.label} ${figure.value}`);
}

describe('cyclesHeader', () => {
  it('counts the cycles and offers the hidden ones', () => {
    assert.deepEqual(textsOf(monorepoGraph(), FIRST), ['2 cycles', '+1 avec les tests']);
  });

  it('offers to hide the tests again once shown', () => {
    assert.deepEqual(textsOf(monorepoGraph(), { ...FIRST, showTests: true }), [
      '3 cycles',
      'Tests inclus',
    ]);
  });

  it('maps both test figures to the tests toggle', () => {
    const graph = monorepoGraph();
    const header = cyclesHeader(graph, FIRST, cyclesModelOf(graph, FIRST));
    assert.deepEqual(header.figures[1]?.action, { type: 'toggleTests' });
    assert.equal(header.figures[0]?.action, undefined);
  });

  it('says 0 cycle with a link when only a test closes the cycle', () => {
    assert.deepEqual(textsOf(testOnly(), FIRST), ['0 cycle', '+1 avec les tests']);
  });

  it('counts files and imports without the hidden tests', () => {
    const graph = monorepoGraph();
    assert.equal(
      cyclesHeader(graph, FIRST, cyclesModelOf(graph, FIRST)).stats,
      '7 fichiers · 6 imports',
    );
  });
});
