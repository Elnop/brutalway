import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { formatFragment } from '#src/shared/fragment-format/lib/formatFragment.ts';

describe('formatFragment', () => {
  it('escapes unsafe characters', () => {
    assert.equal(
      formatFragment('simple', { sel: ['src/a b+c.ts'] }),
      '#simple?sel=src/a%20b%2Bc.ts',
    );
  });

  it('escapes each reserved character', () => {
    const escaped = formatFragment('v', { k: ['a+b', 'a&b', 'a=b', 'a#b', 'a%b'] });
    assert.equal(escaped, '#v?k=a%2Bb&k=a%26b&k=a%3Db&k=a%23b&k=a%25b');
  });

  it('keeps colon, at sign, comma and slash unescaped', () => {
    assert.equal(formatFragment('v', { k: ['a:b@c,d/e'] }), '#v?k=a:b@c,d/e');
  });

  it('writes the id of an external, with its scope and its question mark', () => {
    assert.equal(
      formatFragment('simple', { selx: ['package:@scope/name'], ext: ['all'] }),
      '#simple?selx=package:@scope/name&ext=all',
    );
    assert.equal(formatFragment('simple', { selx: ['http:?'] }), '#simple?selx=http:%3F');
  });

  it('repeats keys with several values', () => {
    assert.equal(formatFragment('simple', { open: ['a', 'b'] }), '#simple?open=a&open=b');
  });

  it('gives the landing for an empty view and record', () => {
    assert.equal(formatFragment('', {}), '#');
    assert.equal(formatFragment('v', {}), '#v');
  });

  it('writes an empty string value and drops an empty list', () => {
    assert.equal(formatFragment('v', { a: [''], b: [] }), '#v?a=');
    assert.equal(formatFragment('v', { b: [] }), '#v');
  });

  it('keeps insertion order', () => {
    assert.equal(formatFragment('v', { z: ['1'], a: ['2'] }), '#v?z=1&a=2');
  });

  it('skips a value that cannot be encoded', () => {
    assert.equal(formatFragment('v', { a: ['\uD800', 'ok'] }), '#v?a=ok');
  });

  it('drops empty keys', () => {
    assert.equal(formatFragment('v', { '': ['x'], a: ['1'] }), '#v?a=1');
  });
});
