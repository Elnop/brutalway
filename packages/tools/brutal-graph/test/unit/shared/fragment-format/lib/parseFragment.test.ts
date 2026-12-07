import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseFragment } from '#src/shared/fragment-format/lib/parseFragment.ts';

describe('parseFragment', () => {
  it('decodes escaped characters', () => {
    assert.deepEqual(parseFragment('#simple?sel=src/a%20b%2Bc.ts'), {
      view: 'simple',
      record: { sel: ['src/a b+c.ts'] },
    });
  });

  it('reads the id of an external back, scope and question mark included', () => {
    assert.deepEqual(parseFragment('#simple?selx=package:@scope/name&ext=all').record, {
      selx: ['package:@scope/name'],
      ext: ['all'],
    });
    assert.deepEqual(parseFragment('#simple?selx=http:%3F').record, { selx: ['http:?'] });
  });

  it('decodes each reserved character', () => {
    const hash = '#v?k=a%2Bb&k=a%26b&k=a%3Db&k=a%23b&k=a%25b&k=a,b&k=a:b&k=a@b';
    assert.deepEqual(parseFragment(hash).record, {
      k: ['a+b', 'a&b', 'a=b', 'a#b', 'a%b', 'a,b', 'a:b', 'a@b'],
    });
  });

  it('collects repeated keys', () => {
    assert.deepEqual(parseFragment('#simple?open=a&open=b').record, { open: ['a', 'b'] });
  });

  it('keeps a literal plus', () => {
    assert.deepEqual(parseFragment('#simple?a+b=c+d').record, { 'a+b': ['c+d'] });
  });

  it('keeps unknown keys and gives an empty value to a pair without equals', () => {
    assert.deepEqual(parseFragment('#v?x=1&flag').record, { x: ['1'], flag: [''] });
  });

  it('skips a pair with a malformed percent sequence', () => {
    assert.deepEqual(parseFragment('#v?bad=%E0%A4%A&ok=1').record, { ok: ['1'] });
  });

  it('gives the landing from an empty hash', () => {
    assert.deepEqual(parseFragment(''), { view: '', record: {} });
    assert.deepEqual(parseFragment('#'), { view: '', record: {} });
  });

  it('accepts a hash without leading sharp', () => {
    assert.deepEqual(parseFragment('simple?a=1'), { view: 'simple', record: { a: ['1'] } });
  });

  it('keeps keys named like Object.prototype members as own keys', () => {
    const { record } = parseFragment('#v?constructor=x&hasOwnProperty=y&__proto__=z&a=1');
    assert.deepEqual(Object.keys(record), ['constructor', 'hasOwnProperty', '__proto__', 'a']);
    assert.deepEqual(Object.getOwnPropertyDescriptor(record, '__proto__')?.value, ['z']);
    assert.deepEqual(record.constructor, ['x']);
    assert.equal(Object.getPrototypeOf(record), Object.prototype);
  });
});
