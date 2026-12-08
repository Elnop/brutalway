import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { CyclesEvent } from '#src/features/app/AppTypes.ts';
import { cyclesKeyHandlers } from '#src/features/app/lib/cyclesKeyHandlers.ts';

describe('cyclesKeyHandlers', () => {
  it('steps back, steps forward and clears the selection', () => {
    const events: CyclesEvent[] = [];
    const handlers = cyclesKeyHandlers((event) => events.push(event));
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
