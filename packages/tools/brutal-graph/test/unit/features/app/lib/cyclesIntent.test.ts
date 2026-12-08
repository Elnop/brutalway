import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { CyclesState } from '#src/features/app/AppTypes.ts';
import { cyclesIntent } from '#src/features/app/lib/cyclesIntent.ts';
import { monorepoGraph } from '#test/support/lib/monorepoGraph.ts';

const GRAPH = monorepoGraph();
const STATE: CyclesState = { anchor: null, selected: null, showTests: false };

describe('cyclesIntent', () => {
  it('selects a file of the drawing', () => {
    assert.deepEqual(cyclesIntent(GRAPH, STATE, { kind: 'select', file: 1 }), {
      event: { type: 'select', file: 1 },
    });
  });

  it('clears the selection', () => {
    assert.deepEqual(cyclesIntent(GRAPH, STATE, { kind: 'clear' }), {
      event: { type: 'select', file: null },
    });
  });

  it('jumps to the folder view for a file outside the drawing', () => {
    assert.deepEqual(cyclesIntent(GRAPH, STATE, { kind: 'folderView', file: 5 }), {
      jump: '#simple?sel=solo/z.ts&layer=cycles',
    });
  });

  it('does nothing for no intent', () => {
    assert.equal(cyclesIntent(GRAPH, STATE, { kind: 'none' }), null);
  });
});
