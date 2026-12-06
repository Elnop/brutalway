import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { FitSnapshot } from '#src/features/app/AppTypes.ts';
import { shouldFit } from '#src/features/app/lib/shouldFit.ts';

const INSETS = { top: 24, bottom: 152, left: 24, right: 24 };
const SNAPSHOT: FitSnapshot = { key: 'k', size: { w: 800, h: 600 }, insets: INSETS };

describe('shouldFit', () => {
  it('fits a first time once the viewport has a size', () => {
    assert.equal(shouldFit(null, SNAPSHOT, false), true);
  });

  it('waits while the viewport measures zero, without consuming the key', () => {
    assert.equal(shouldFit(null, { ...SNAPSHOT, size: { w: 0, h: 600 } }, false), false);
    assert.equal(shouldFit(null, { ...SNAPSHOT, size: { w: 800, h: 0 } }, false), false);
  });

  it('does not refit the same view', () => {
    assert.equal(shouldFit(SNAPSHOT, { ...SNAPSHOT, size: { w: 800, h: 600 } }, false), false);
  });

  it('refits when the key or the viewport size change', () => {
    assert.equal(shouldFit(SNAPSHOT, { ...SNAPSHOT, key: 'other' }, false), true);
    assert.equal(shouldFit(SNAPSHOT, { ...SNAPSHOT, size: { w: 900, h: 600 } }, false), true);
  });

  it('keeps the view when only the insets change, as when a selection grows the controls', () => {
    assert.equal(
      shouldFit(SNAPSHOT, { ...SNAPSHOT, insets: { ...INSETS, bottom: 200 } }, false),
      false,
    );
    assert.equal(
      shouldFit(SNAPSHOT, { ...SNAPSHOT, insets: { ...INSETS, top: 68 } }, false),
      false,
    );
  });

  it('keeps a manual view on resize but not on a new key', () => {
    const resized = { ...SNAPSHOT, size: { w: 900, h: 600 } };
    assert.equal(shouldFit(SNAPSHOT, resized, true), false);
    assert.equal(
      shouldFit(SNAPSHOT, { ...SNAPSHOT, insets: { ...INSETS, bottom: 9 } }, true),
      false,
    );
    assert.equal(shouldFit(SNAPSHOT, { ...resized, key: 'other' }, true), true);
  });
});
