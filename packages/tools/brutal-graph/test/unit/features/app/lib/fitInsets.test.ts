import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fitInsets } from '#src/features/app/lib/fitInsets.ts';

describe('fitInsets', () => {
  it('keeps the scene above the measured overlay', () => {
    assert.deepEqual(fitInsets(120, false), { top: 24, bottom: 152, left: 24, right: 24 });
  });

  it('leaves room for a floating reopen button', () => {
    assert.equal(fitInsets(80, true).top, 68);
    assert.equal(fitInsets(80, true).bottom, 112);
  });
});
