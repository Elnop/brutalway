import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { focusIntent } from '#src/features/app/lib/focusIntent.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import { monorepoGraph } from '#test/support/lib/monorepoGraph.ts';

const GRAPH = monorepoGraph();

describe('focusIntent', () => {
  it('selects a file of the drawing', () => {
    assert.deepEqual(focusIntent(GRAPH, false, 'cycles', { kind: 'select', file: 1 }), {
      event: { type: 'select', file: 1 },
    });
  });

  it('clears the selection', () => {
    assert.deepEqual(focusIntent(GRAPH, false, 'cycles', { kind: 'clear' }), {
      event: { type: 'select', file: null },
    });
  });

  it('jumps to the folder view for a file outside the drawing', () => {
    assert.deepEqual(focusIntent(GRAPH, false, 'cycles', { kind: 'folderView', file: 5 }), {
      jump: '#simple?sel=solo/z.ts&layer=cycles',
    });
  });

  it('does nothing for no intent', () => {
    assert.equal(focusIntent(GRAPH, false, 'cycles', { kind: 'none' }), null);
  });

  it('jumps to the folder view with the hot layer', () => {
    assert.deepEqual(focusIntent(hotGraph(), false, 'hot', { kind: 'folderView', file: 3 }), {
      jump: '#simple?sel=lib/c.test.ts&layer=hot',
    });
  });
});
