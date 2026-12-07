import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { plainColor } from '#src/features/app/lib/plainColor.ts';

describe('plainColor', () => {
  it('keeps an rgb or rgba color as it is', () => {
    assert.equal(plainColor('rgb(20, 20, 20)'), 'rgb(20, 20, 20)');
    assert.equal(plainColor('rgba(20, 20, 20, 0.5)'), 'rgba(20, 20, 20, 0.5)');
  });

  it('turns a fully transparent color into none', () => {
    assert.equal(plainColor('rgba(0, 0, 0, 0)'), 'none');
  });

  it('leaves other color syntaxes to the browser', () => {
    assert.equal(plainColor('color(srgb 0.9 0.4 0.1)'), null);
    assert.equal(plainColor('transparent'), null);
  });
});
