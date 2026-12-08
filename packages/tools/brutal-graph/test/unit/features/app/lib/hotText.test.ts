import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { GroupSideBox } from '#src/features/app/AppTypes.ts';
import {
  charsFor,
  clipEnd,
  clipStart,
  groupCaption,
  typeCaption,
} from '#src/features/app/lib/hotText.ts';

function groupOf(key: string, label: string, count: number): GroupSideBox {
  return {
    kind: 'group',
    key,
    label,
    count,
    typeOnly: 0,
    openable: true,
    members: [],
    excludes: [],
  };
}

describe('charsFor', () => {
  it('fits the characters between the paddings', () => {
    assert.equal(charsFor(220), 25);
    assert.equal(charsFor(220, 20), 22);
    assert.equal(charsFor(5), 1);
  });
});

describe('clipEnd and clipStart', () => {
  it('leave a short text alone', () => {
    assert.equal(clipEnd('abc', 5), 'abc');
    assert.equal(clipStart('abc', 5), 'abc');
  });

  it('cut the end or the start with an ellipsis, in the given width', () => {
    assert.equal(clipEnd('abcdefgh', 5), 'abcd…');
    assert.equal(clipStart('abcdefgh', 5), '…efgh');
    assert.equal(clipStart('abcdefgh', 1), '…');
  });
});

describe('groupCaption', () => {
  it('writes the folder and its count', () => {
    assert.equal(groupCaption(groupOf('lib', 'lib', 30), 25), 'lib · 30');
  });

  it('keeps the end of a long folder and the count', () => {
    const caption = groupCaption(groupOf('src/very/long/folder', 'src/very/long/folder', 12), 16);
    assert.equal(caption, '…ong/folder · 12');
  });

  it('keeps the start of a label that is not a folder', () => {
    const others = groupOf('…', 'autres (12 dossiers)', 123);
    assert.equal(groupCaption(others, 20), 'autres (12 do… · 123');
  });

  it('writes the rest of a folder as is', () => {
    assert.equal(groupCaption(groupOf('lib/+', '+ 23 fichiers', 23), 25), '+ 23 fichiers');
    assert.equal(groupCaption(groupOf('+', '+ 3 fichiers', 3), 25), '+ 3 fichiers');
  });
});

describe('typeCaption', () => {
  it('counts the type-only files', () => {
    assert.equal(typeCaption(3), 'dont 3 type');
  });
});
