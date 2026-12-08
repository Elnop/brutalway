import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { FindingEvent } from '#src/features/app/AppTypes.ts';
import { findingKeyHandlers } from '#src/features/app/lib/findingKeyHandlers.ts';

describe('findingKeyHandlers', () => {
  it('steps back, steps forward and clears the selection', () => {
    const events: FindingEvent[] = [];
    const handlers = findingKeyHandlers((event) => events.push(event));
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
