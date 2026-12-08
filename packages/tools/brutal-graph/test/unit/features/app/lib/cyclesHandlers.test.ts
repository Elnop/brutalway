import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { CyclesEvent } from '#src/features/app/AppTypes.ts';
import { cyclesHandlers } from '#src/features/app/lib/cyclesHandlers.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import { cyclesModelOf } from '#test/support/lib/cyclesModelOf.ts';
import { monorepoGraph } from '#test/support/lib/monorepoGraph.ts';

const GRAPH = monorepoGraph();
const STATE = { anchor: null, selected: null, showTests: false };

function setup(): {
  events: CyclesEvent[];
  writes: string[];
  handlers: ReturnType<typeof cyclesHandlers>;
} {
  const events: CyclesEvent[] = [];
  const writes: string[] = [];
  const link: LinkBinding = {
    view: 'cycles',
    fragment: '#cycles',
    revision: 0,
    onWrite: (_mode, fragment) => writes.push(fragment),
    onIgnored: () => undefined,
  };
  const binding = {
    state: STATE,
    model: cyclesModelOf(GRAPH, STATE),
    dispatch: (event: CyclesEvent) => events.push(event),
  };
  return { events, writes, handlers: cyclesHandlers({ graph: GRAPH, link }, binding) };
}

describe('cyclesHandlers', () => {
  it('maps the tests toggle of the header', () => {
    const { events, handlers } = setup();
    handlers.onHeader({ type: 'toggleTests' });
    assert.deepEqual(events, [{ type: 'tests', show: true }]);
  });

  it('selects a file of the drawn cycle from the details', () => {
    const { events, handlers } = setup();
    handlers.onInfo({ type: 'revealFile', file: 1 });
    assert.deepEqual(events, [{ type: 'select', file: 1 }]);
  });

  it('opens the folder view for a file outside the drawn cycle', () => {
    const { writes, handlers } = setup();
    handlers.onInfo({ type: 'revealFile', file: 5 });
    assert.deepEqual(writes, ['#simple?sel=solo/z.ts&layer=cycles']);
  });

  it('jumps to the first file of the cycle', () => {
    const { writes, handlers } = setup();
    handlers.onJump?.();
    assert.deepEqual(writes, ['#simple?sel=src/a%20b,c.ts&layer=cycles']);
  });
});
