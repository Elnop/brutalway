import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { mergeDeepest, parentOf } from '#src/features/app/lib/hotMerge.ts';
import { hotGroupOf as groupOf } from '#test/support/lib/hotGroupOf.ts';

describe('parentOf', () => {
  it('drops the last segment', () => {
    assert.equal(parentOf('a/b/c'), 'a/b');
    assert.equal(parentOf('a'), '');
  });
});

describe('mergeDeepest', () => {
  it('leaves a side within the cap untouched', () => {
    const groups = [groupOf('a/b', 1), groupOf('c', 2)];
    assert.deepEqual(
      mergeDeepest(groups, 1).map((group) => group.key),
      ['a/b', 'c'],
    );
  });

  it('merges the deepest then smallest group into a created parent', () => {
    const groups = [
      ...Array.from({ length: 9 }, (_, index) => groupOf(`a/f${index}`, index + 1)),
      groupOf('deep/x/y', 50),
    ];
    const merged = mergeDeepest(groups, 1);
    const keys = merged.map((group) => group.key);
    assert.ok(keys.includes('deep/x'));
    assert.ok(!keys.includes('deep/x/y'));
    assert.equal(merged.length, 8);
  });

  it('never merges at or above the floor', () => {
    const groups = Array.from({ length: 12 }, (_, index) => groupOf(`t${index}`, 1));
    assert.equal(mergeDeepest(groups, 1).length, 12);
    const nested = Array.from({ length: 12 }, (_, index) => groupOf(`p/q${index}`, 1));
    assert.equal(mergeDeepest(nested, 2).length, 12);
  });

  it('sums counts and files into the parent', () => {
    const groups = Array.from({ length: 10 }, (_, index) => groupOf(`a/f${index}`, 2));
    const parent = mergeDeepest(groups, 1).find((group) => group.key === 'a');
    assert.equal(parent?.count, 6);
    assert.equal(parent?.files.length, 6);
  });
});
