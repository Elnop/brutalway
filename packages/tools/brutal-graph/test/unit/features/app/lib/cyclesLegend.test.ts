import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { CyclesState } from '#src/features/app/AppTypes.ts';
import { cyclesLegend } from '#src/features/app/lib/cyclesLegend.ts';
import { cyclesModelOf } from '#test/support/lib/cyclesModelOf.ts';
import { monorepoGraph } from '#test/support/lib/monorepoGraph.ts';

const GRAPH = monorepoGraph();
const FIRST: CyclesState = { anchor: null, selected: null, showTests: false };

describe('cyclesLegend', () => {
  it('lists the roles of the drawn files then the edge styles', () => {
    const legend = cyclesLegend(GRAPH, cyclesModelOf(GRAPH, FIRST));
    assert.deepEqual(legend, [
      { label: 'logique', swatch: 'bg-role-module' },
      { label: 'import de type', swatch: 'bg-swatch-ring-dashed' },
      { label: 'import dynamique', swatch: 'bg-swatch-ring-dotted' },
    ]);
  });

  it('only lists the roles of the shown cycle', () => {
    const state = { anchor: 6, selected: null, showTests: true };
    const legend = cyclesLegend(GRAPH, cyclesModelOf(GRAPH, state));
    assert.deepEqual(
      legend.map((entry) => entry.swatch),
      ['bg-role-module', 'bg-role-test', 'bg-swatch-ring-dashed', 'bg-swatch-ring-dotted'],
    );
  });

  it('keeps only the edge styles without a drawing', () => {
    const empty = { ...GRAPH, edges: [] };
    assert.deepEqual(
      cyclesLegend(empty, cyclesModelOf(empty, FIRST)).map((entry) => entry.swatch),
      ['bg-swatch-ring-dashed', 'bg-swatch-ring-dotted'],
    );
  });
});
