import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { HotGroup } from '#src/features/app/AppTypes.ts';
import { capGroups, othersKey } from '#src/features/app/lib/hotCap.ts';
import { hotGroupOf } from '#test/support/lib/hotGroupOf.ts';

function groupOf(key: string, count: number): HotGroup {
  return { ...hotGroupOf(key, count), typeOnly: 1 };
}

describe('othersKey', () => {
  it('is the bare mark at the top and prefixed inside a folder', () => {
    assert.equal(othersKey(''), '…');
    assert.equal(othersKey('lib'), 'lib/…');
  });
});

describe('capGroups', () => {
  it('sorts by count then path when within the cap', () => {
    const groups = capGroups([groupOf('b', 1), groupOf('a', 1), groupOf('c', 3)], '');
    assert.deepEqual(
      groups.map((group) => group.key),
      ['c', 'a', 'b'],
    );
  });

  it('keeps the 7 largest and merges the rest into autres', () => {
    const groups = capGroups(
      Array.from({ length: 12 }, (_, index) => groupOf(`t${index}`, index + 1)),
      'lib',
    );
    assert.equal(groups.length, 8);
    const others = groups[7];
    assert.equal(others?.key, 'lib/…');
    assert.equal(others?.label, 'autres (5 dossiers)');
    assert.equal(others?.count, 15);
    assert.equal(others?.typeOnly, 5);
    assert.equal(others?.parts.length, 5);
    assert.equal(others?.openable, true);
  });
});
