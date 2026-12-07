import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { dismissalFor } from '#src/features/root/lib/dismissalFor.ts';

describe('dismissalFor', () => {
  it('keeps a dismissal while the route stays the same', () => {
    const current = { routeId: '', dismissedId: 'changes' };
    assert.equal(dismissalFor(current, ''), current);
  });

  it('forgets the dismissal once the route changes', () => {
    assert.deepEqual(dismissalFor({ routeId: '', dismissedId: 'changes' }, 'changes'), {
      routeId: 'changes',
      dismissedId: null,
    });
  });
});
