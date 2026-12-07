import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pixelColor } from '#src/features/app/lib/pixelColor.ts';

describe('pixelColor', () => {
  it('writes an opaque pixel as rgb', () => {
    assert.equal(pixelColor([234, 88, 12, 255]), 'rgb(234, 88, 12)');
  });

  it('writes a translucent pixel as rgba', () => {
    assert.equal(pixelColor([0, 0, 0, 128]), 'rgba(0, 0, 0, 0.502)');
  });

  it('writes a transparent pixel as none', () => {
    assert.equal(pixelColor([10, 10, 10, 0]), 'none');
  });
});
