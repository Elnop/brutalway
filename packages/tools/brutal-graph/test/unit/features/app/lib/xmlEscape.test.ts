import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { xmlEscape } from '#src/features/app/lib/xmlEscape.ts';

describe('xmlEscape', () => {
  it('escapes the markup characters', () => {
    assert.equal(xmlEscape('a & <b> "c"'), 'a &amp; &lt;b&gt; &quot;c&quot;');
  });

  it('replaces the characters XML forbids with U+FFFD', () => {
    assert.equal(
      xmlEscape('a\u0000b\u0001c\u000bd\u001fe\uFFFEf\uFFFFg'),
      'a\uFFFDb\uFFFDc\uFFFDd\uFFFDe\uFFFDf\uFFFDg',
    );
  });

  it('keeps tab, newline, carriage return and astral characters', () => {
    assert.equal(xmlEscape('a\tb\nc\rd😀'), 'a\tb\nc\rd😀');
  });

  it('replaces a lone surrogate but not a pair', () => {
    assert.equal(xmlEscape('x\uD83Dy\uDE00z'), 'x\uFFFDy\uFFFDz');
  });
});
