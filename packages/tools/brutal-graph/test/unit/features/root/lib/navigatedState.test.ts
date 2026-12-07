import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { navigatedState } from '#src/features/root/lib/navigatedState.ts';

describe('navigatedState', () => {
  it('bumps the revision when the hash differs from the stored fragment', () => {
    assert.deepEqual(navigatedState({ fragment: '#simple', revision: 2 }, '#simple?depth=3'), {
      fragment: '#simple?depth=3',
      revision: 3,
    });
  });

  it('keeps the state when the hash is the fragment already written', () => {
    const previous = { fragment: '#simple?depth=3', revision: 2 };
    assert.equal(navigatedState(previous, '#simple?depth=3'), previous);
  });

  it('bumps when going back to the landing', () => {
    assert.deepEqual(navigatedState({ fragment: '#simple', revision: 0 }, ''), {
      fragment: '',
      revision: 1,
    });
  });
});
