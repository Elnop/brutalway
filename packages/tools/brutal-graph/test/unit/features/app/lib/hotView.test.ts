import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { HotEvent } from '#src/features/app/AppTypes.ts';
import { hotView } from '#src/features/app/lib/hotView.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import { hotModelOf } from '#test/support/lib/hotModelOf.ts';
import { hotStart } from '#test/support/lib/hotStart.ts';

describe('hotView', () => {
  it('carries the graph and the selection and turns box events into hot events', () => {
    const events: HotEvent[] = [];
    const graph = hotGraph();
    const state = { ...hotStart(), selected: 2 };
    const view = hotView(graph, {
      state,
      model: hotModelOf(graph, state),
      dispatch: (event) => events.push(event),
    });
    assert.equal(view.graph, graph);
    assert.equal(view.selected, 2);
    view.handlers.onSelect(4);
    view.handlers.onOpen('in', 'lib');
    view.handlers.onClose('out', 'app');
    assert.deepEqual(events, [
      { type: 'select', file: 4 },
      { type: 'open', side: 'in', key: 'lib' },
      { type: 'close', side: 'out', key: 'app' },
    ]);
  });
});
