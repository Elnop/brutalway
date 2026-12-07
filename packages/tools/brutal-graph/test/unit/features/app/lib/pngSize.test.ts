import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pngSize } from '#src/features/app/lib/pngSize.ts';

describe('pngSize', () => {
  it('renders at twice the size by default', () => {
    assert.deepEqual(pngSize({ width: 1400, height: 900 }), {
      fits: true,
      width: 2800,
      height: 1800,
    });
  });

  it('refuses an image over the pixel budget', () => {
    const size = pngSize({ width: 2500, height: 1700 });
    assert.deepEqual(size, { fits: false, message: 'Trop grand pour un PNG, utilisez SVG' });
  });

  it('accepts an image exactly at the pixel budget', () => {
    assert.equal(pngSize({ width: 2000, height: 2000 }).fits, true);
  });

  it('refuses a side over the canvas limit even with few pixels', () => {
    assert.equal(pngSize({ width: 9000, height: 10 }).fits, false);
  });

  it('honours another scale', () => {
    assert.deepEqual(pngSize({ width: 5000, height: 3000 }, 1), {
      fits: true,
      width: 5000,
      height: 3000,
    });
  });
});
