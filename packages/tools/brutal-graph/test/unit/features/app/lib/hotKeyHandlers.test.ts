import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { HotEvent } from '#src/features/app/AppTypes.ts';
import { hotKeyHandlers } from '#src/features/app/lib/hotKeyHandlers.ts';

describe('hotKeyHandlers', () => {
  it('steps back and forth and clears the selection', () => {
    const events: HotEvent[] = [];
    const handlers = hotKeyHandlers((event) => events.push(event));
    handlers.previous();
    handlers.next();
    handlers.clear();
    assert.deepEqual(events, [
      { type: 'step', by: -1 },
      { type: 'step', by: 1 },
      { type: 'select', file: null },
    ]);
  });
});
