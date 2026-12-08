import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  entry,
  firstOf,
  ignoredWhen,
  parseTests,
  strayEntries,
} from '#src/features/app/lib/fragmentValue.ts';
import { recordOf } from '#test/support/lib/fragments.ts';

describe('fragmentValue', () => {
  it('writes an entry and reads the first value with the extras', () => {
    assert.equal(entry('a', 'b'), 'a=b');
    assert.deepEqual(firstOf(recordOf('#x?k=1&k=2&k=3'), 'k'), {
      value: '1',
      extra: ['k=2', 'k=3'],
    });
    assert.deepEqual(firstOf(recordOf('#x'), 'k'), { value: null, extra: [] });
  });

  it('lists a rejected value only when there is one', () => {
    assert.deepEqual(ignoredWhen(true, 'k', 'v'), ['k=v']);
    assert.deepEqual(ignoredWhen(true, 'k', null), []);
    assert.deepEqual(ignoredWhen(false, 'k', 'v'), []);
  });
});

describe('parseTests', () => {
  it('shows the tests for 1 and hides them otherwise', () => {
    assert.deepEqual(parseTests(recordOf('#x?tests=1')), { patch: true, ignored: [] });
    assert.deepEqual(parseTests(recordOf('#x')), { patch: false, ignored: [] });
  });

  it('ignores another value and a repeated key', () => {
    assert.deepEqual(parseTests(recordOf('#x?tests=yes')), {
      patch: false,
      ignored: ['tests=yes'],
    });
    assert.deepEqual(parseTests(recordOf('#x?tests=1&tests=1')).ignored, ['tests=1']);
  });
});

describe('strayEntries', () => {
  it('lists every value of the keys the view does not own', () => {
    const own = new Set(['sel']);
    assert.deepEqual(strayEntries(recordOf('#x?sel=a&cwd=b&cwd=c&layer=d'), own), [
      'cwd=b',
      'cwd=c',
      'layer=d',
    ]);
  });
});
