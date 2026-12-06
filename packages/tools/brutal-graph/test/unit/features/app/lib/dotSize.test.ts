import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { dotSize } from '#src/features/app/lib/dotSize.ts';

describe('dotSize', () => {
  it('scales the dot grid with the zoom', () => {
    assert.equal(dotSize(1), 18);
    assert.equal(dotSize(2), 36);
  });

  it('doubles the grid step until it is at least 9 pixels', () => {
    assert.equal(dotSize(0.1), 14.4);
    assert.equal(dotSize(0.5), 9);
  });
});
