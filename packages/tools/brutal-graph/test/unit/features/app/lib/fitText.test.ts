import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fitText } from '#src/features/app/lib/fitText.ts';

describe('fitText', () => {
  it('keeps a text that fits', () => {
    assert.equal(fitText('hello', 100, 60), 'hello');
  });

  it('cuts a clipped text and ends it with an ellipsis', () => {
    assert.equal(fitText('abcdefghij', 50, 100), 'abcd…');
  });

  it('keeps a text that overflows by a rounding error only', () => {
    assert.equal(fitText('42', 20, 20.6), '42');
  });

  it('keeps the text of an element that reports no visible width', () => {
    assert.equal(fitText('hello', 0, 60), 'hello');
  });

  it('keeps one character of a very narrow box', () => {
    assert.equal(fitText('abcdefghij', 1, 100), 'a…');
  });

  it('never splits a surrogate pair', () => {
    assert.equal(fitText('😀😀😀😀😀😀😀😀😀😀', 50, 100), '😀😀😀😀…');
  });
});
