import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { GroupSideBox } from '#src/features/app/AppTypes.ts';
import { groupLines } from '#src/features/app/lib/groupLines.ts';

function groupOf(excludes: string[], typeOnly: number): GroupSideBox {
  return {
    kind: 'group',
    key: 'src/lib',
    label: 'src/lib',
    count: 45,
    typeOnly,
    openable: true,
    members: [],
    excludes,
  };
}

describe('groupLines', () => {
  it('is only the caption for a plain group', () => {
    assert.deepEqual(groupLines(groupOf([], 0), 25), ['src/lib · 45']);
  });

  it('adds what the group leaves out and the type-only files', () => {
    assert.deepEqual(groupLines(groupOf(['card', 'deck'], 5), 25), [
      'src/lib · 45',
      'hors card, deck',
      'dont 5 type',
    ]);
  });

  it('names three folders then an ellipsis', () => {
    const lines = groupLines(groupOf(['a', 'b', 'c', 'd'], 0), 25);
    assert.equal(lines[1], 'hors a, b, c…');
  });

  it('clips a long list to the width', () => {
    const lines = groupLines(groupOf(['scryfall', 'deck', 'card'], 0), 14);
    assert.equal(lines[1], 'hors scryfall…');
  });
});
