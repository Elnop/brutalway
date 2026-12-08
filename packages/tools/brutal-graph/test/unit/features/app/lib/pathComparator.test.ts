import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { comparePaths } from '#src/features/app/lib/pathComparator.ts';

describe('comparePaths', () => {
  it('orders by code unit and returns 0 on equality', () => {
    assert.equal(comparePaths('a/b', 'a/c'), -1);
    assert.equal(comparePaths('b', 'a'), 1);
    assert.equal(comparePaths('a', 'a'), 0);
  });
});
