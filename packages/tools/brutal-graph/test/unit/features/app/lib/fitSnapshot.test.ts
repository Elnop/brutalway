import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fitSnapshot } from '#src/features/app/lib/fitSnapshot.ts';

describe('fitSnapshot', () => {
  it('reads the viewport size and the overlay height at fit time', () => {
    const viewport = { offsetWidth: 800, offsetHeight: 600 };
    const overlay = { offsetWidth: 400, offsetHeight: 120 };
    assert.deepEqual(fitSnapshot('k', { viewport, overlay }, false), {
      key: 'k',
      size: { w: 800, h: 600 },
      insets: { top: 24, bottom: 152, left: 24, right: 24 },
    });
  });

  it('measures zero while the elements are not mounted', () => {
    assert.deepEqual(fitSnapshot('k', { viewport: null, overlay: null }, true), {
      key: 'k',
      size: { w: 0, h: 0 },
      insets: { top: 68, bottom: 32, left: 24, right: 24 },
    });
  });
});
