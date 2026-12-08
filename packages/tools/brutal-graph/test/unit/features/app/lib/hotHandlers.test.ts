import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { HotEvent } from '#src/features/app/AppTypes.ts';
import { hotHandlers } from '#src/features/app/lib/hotHandlers.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import { hotModelOf } from '#test/support/lib/hotModelOf.ts';
import { hotStart } from '#test/support/lib/hotStart.ts';

const GRAPH = hotGraph();

function setup(file: number | null = null): {
  events: HotEvent[];
  writes: string[];
  handlers: ReturnType<typeof hotHandlers>;
} {
  const events: HotEvent[] = [];
  const writes: string[] = [];
  const link: LinkBinding = {
    view: 'hot',
    fragment: '#hot',
    revision: 0,
    onWrite: (_mode, fragment) => writes.push(fragment),
    onIgnored: () => undefined,
  };
  const state = { ...hotStart(), file };
  const binding = {
    state,
    model: hotModelOf(GRAPH, state),
    dispatch: (event: HotEvent) => events.push(event),
  };
  return { events, writes, handlers: hotHandlers({ graph: GRAPH, link }, binding) };
}

describe('hotHandlers', () => {
  it('maps the tests toggle of the header', () => {
    const { events, handlers } = setup();
    handlers.onHeader({ type: 'toggleTests' });
    handlers.onHeader({ type: 'focusStep', file: 1 });
    assert.deepEqual(events, [{ type: 'tests', show: true }]);
  });

  it('selects a drawn file from the details', () => {
    const { events, handlers } = setup(2);
    handlers.onInfo({ type: 'revealFile', file: 4 });
    assert.deepEqual(events, [{ type: 'select', file: 4 }]);
  });

  it('opens the folder view for a file that is not drawn', () => {
    const { events, writes, handlers } = setup(2);
    handlers.onInfo({ type: 'revealFile', file: 3 });
    assert.deepEqual(events, []);
    assert.deepEqual(writes, ['#simple?sel=lib/c.test.ts&layer=hot']);
  });

  it('closes the selection when the details panel closes', () => {
    const { events, handlers } = setup();
    handlers.onInfo({ type: 'panel', side: 'info', open: false });
    assert.deepEqual(events, [{ type: 'select', file: null }]);
  });

  it('jumps to the centre in the folder view', () => {
    const { writes, handlers } = setup();
    handlers.onJump?.();
    assert.deepEqual(writes, ['#simple?sel=lib/a.ts&layer=hot']);
  });
});
