import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readBoxPaint } from '#src/features/app/lib/readBoxPaint.ts';
import { fake, fakeDom } from '#test/support/lib/fakeDom.ts';

function strokeOf(style: string): ReturnType<typeof readBoxPaint> {
  const element = fake({
    tag: 'div',
    styles: { 'border-top-width': '2px', 'border-top-style': style },
  });
  return readBoxPaint(fakeDom, element);
}

describe('readBoxPaint', () => {
  it('draws a dashed border dashed', () => {
    assert.equal(strokeOf('dashed').dash, '6 4');
  });

  it('draws a dotted border dotted', () => {
    assert.equal(strokeOf('dotted').dash, '2 4');
  });

  it('draws a solid border without dash', () => {
    assert.equal(strokeOf('solid').dash, null);
  });
});
