import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hotFrame } from '#src/features/app/lib/hotFrame.ts';

describe('hotFrame', () => {
  it('views the whole drawing and never shrinks it below its natural size', () => {
    const frame = hotFrame({
      centre: { x: 0, y: 0, w: 1, h: 1 },
      boxes: [],
      width: 1000,
      height: 500,
    });
    assert.equal(frame.viewBox, '0 0 1000 500');
    assert.deepEqual(frame.style, {
      minWidth: 1000,
      minHeight: 500,
      maxWidth: 1600,
      maxHeight: 800,
    });
  });
});
