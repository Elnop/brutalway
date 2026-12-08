import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotJump } from '#src/features/app/lib/hotJump.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import { hotModelOf } from '#test/support/lib/hotModelOf.ts';
import { hotStart } from '#test/support/lib/hotStart.ts';

const GRAPH = hotGraph();

describe('hotJump', () => {
  it('opens the folder view on the centre by default', () => {
    const model = hotModelOf(GRAPH, hotStart());
    assert.equal(hotJump(GRAPH, hotStart(), model), '#simple?sel=lib/a.ts&layer=hot');
  });

  it('opens it on the selected file and keeps the tests the view shows', () => {
    const state = { ...hotStart(), selected: 4, showTests: true };
    const jump = hotJump(GRAPH, state, hotModelOf(GRAPH, state));
    assert.equal(jump, '#simple?sel=ui/v.ts&tests=1&layer=hot');
  });

  it('has nowhere to go without a file', () => {
    const empty = { ...GRAPH, edges: [] };
    assert.equal(hotJump(empty, hotStart(), hotModelOf(empty, hotStart())), null);
  });
});
