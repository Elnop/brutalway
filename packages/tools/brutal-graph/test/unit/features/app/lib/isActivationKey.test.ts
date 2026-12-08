import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { isActivationKey } from '#src/features/app/lib/isActivationKey.ts';

describe('isActivationKey', () => {
  it('accepts Enter and Space', () => {
    assert.equal(isActivationKey('Enter'), true);
    assert.equal(isActivationKey(' '), true);
  });

  it('rejects other keys', () => {
    assert.equal(isActivationKey('a'), false);
  });
});
