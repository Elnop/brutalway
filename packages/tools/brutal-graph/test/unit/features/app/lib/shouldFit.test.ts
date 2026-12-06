import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { FitSnapshot } from '#src/features/app/AppTypes.ts';
import { shouldFit } from '#src/features/app/lib/shouldFit.ts';

const INSETS = { top: 24, bottom: 152, left: 24, right: 24 };
const SNAPSHOT: FitSnapshot = { key: 'k', size: { w: 800, h: 600 }, insets: INSETS };

describe('shouldFit', () => {
  it('fits a first time once the viewport has a size', () => {
    assert.equal(shouldFit(null, SNAPSHOT), true);
  });

  it('waits while the viewport measures zero, without consuming the key', () => {
    assert.equal(shouldFit(null, { ...SNAPSHOT, size: { w: 0, h: 600 } }), false);
    assert.equal(shouldFit(null, { ...SNAPSHOT, size: { w: 800, h: 0 } }), false);
  });

  it('does not refit the same view', () => {
    assert.equal(shouldFit(SNAPSHOT, { ...SNAPSHOT, size: { w: 800, h: 600 } }), false);
  });

  it('refits when the key, the viewport size or the insets change', () => {
    assert.equal(shouldFit(SNAPSHOT, { ...SNAPSHOT, key: 'other' }), true);
    assert.equal(shouldFit(SNAPSHOT, { ...SNAPSHOT, size: { w: 900, h: 600 } }), true);
    assert.equal(shouldFit(SNAPSHOT, { ...SNAPSHOT, insets: { ...INSETS, bottom: 200 } }), true);
    assert.equal(shouldFit(SNAPSHOT, { ...SNAPSHOT, insets: { ...INSETS, top: 68 } }), true);
  });
});
