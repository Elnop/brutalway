import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readTheme } from '#src/features/app/lib/readTheme.ts';
import { fake, fakeDom } from '#test/support/lib/fakeDom.ts';
import { fakeSection } from '#test/support/lib/fakeSection.ts';

describe('readTheme', () => {
  it('reads the canvas colour from the given selector', () => {
    const theme = readTheme(fakeDom, fakeSection(), '.bg-viewport');
    assert.equal(theme.canvas, 'rgb(251, 250, 247)');
    assert.equal(theme.chrome, 'rgb(255, 255, 255)');
    assert.equal(theme.sansFamily, 'sans-serif');
  });

  it('takes the canvas from another element when asked', () => {
    const drawing = fake({
      tag: 'div',
      classes: ['bg-drawing'],
      styles: { 'background-color': 'rgb(1, 2, 3)' },
    });
    const root = fake({ tag: 'div', children: [drawing] });
    assert.equal(readTheme(fakeDom, root, '.bg-drawing').canvas, 'rgb(1, 2, 3)');
  });

  it('falls back to the section colours without the canvas element', () => {
    const root = fake({ tag: 'div', styles: { 'background-color': 'rgb(9, 9, 9)' } });
    assert.equal(readTheme(fakeDom, root, '.bg-drawing').canvas, 'rgb(9, 9, 9)');
  });
});
