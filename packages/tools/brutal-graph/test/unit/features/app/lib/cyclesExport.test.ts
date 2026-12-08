import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { CyclesState } from '#src/features/app/AppTypes.ts';
import { cyclesExport } from '#src/features/app/lib/cyclesExport.ts';
import { cyclesModelOf } from '#test/support/lib/cyclesModelOf.ts';
import { monorepoGraph } from '#test/support/lib/monorepoGraph.ts';

const GRAPH = monorepoGraph();
const FIRST: CyclesState = { anchor: null, selected: null, showTests: false };

describe('cyclesExport', () => {
  it('titles the drawing with the project and the position', () => {
    const content = cyclesExport(GRAPH, 'demo', cyclesModelOf(GRAPH, FIRST));
    assert.equal(content.title, 'demo › Cycles 1/2');
  });

  it('names the file after the cycle number', () => {
    const state = { ...FIRST, anchor: 3 };
    const content = cyclesExport(GRAPH, 'demo', cyclesModelOf(GRAPH, state));
    assert.deepEqual(content.naming, { project: 'demo', view: 'cycles', cwd: '', context: '2' });
  });

  it('carries the legend of the drawing', () => {
    const content = cyclesExport(GRAPH, 'demo', cyclesModelOf(GRAPH, FIRST));
    assert.ok(content.legend.some((entry) => entry.label === 'import de type'));
  });
});
