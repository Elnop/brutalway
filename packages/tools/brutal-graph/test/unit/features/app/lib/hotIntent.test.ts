import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotIntent } from '#src/features/app/lib/hotIntent.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import { hotStart } from '#test/support/lib/hotStart.ts';

const GRAPH = hotGraph();

describe('hotIntent', () => {
  it('selects the file or clears the selection', () => {
    assert.deepEqual(hotIntent(GRAPH, hotStart(), { kind: 'select', file: 2 }), {
      event: { type: 'select', file: 2 },
    });
    assert.deepEqual(hotIntent(GRAPH, hotStart(), { kind: 'clear' }), {
      event: { type: 'select', file: null },
    });
  });

  it('jumps to the folder view with the hot layer', () => {
    assert.deepEqual(hotIntent(GRAPH, hotStart(), { kind: 'folderView', file: 3 }), {
      jump: '#simple?sel=lib/c.test.ts&layer=hot',
    });
  });

  it('does nothing for no intent', () => {
    assert.equal(hotIntent(GRAPH, hotStart(), { kind: 'none' }), null);
  });
});
