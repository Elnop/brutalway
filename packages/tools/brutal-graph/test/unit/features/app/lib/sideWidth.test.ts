import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HOT_BOX_MAX_WIDTH, HOT_BOX_WIDTH } from '#src/features/app/configs/AppConfig.ts';
import type { SideBox } from '#src/features/app/AppTypes.ts';
import { sideWidth } from '#src/features/app/lib/sideWidth.ts';
import { hubGraphOf } from '#test/support/lib/hubGraph.ts';

function groupOf(label: string, count: number): SideBox {
  return {
    kind: 'group',
    key: label,
    label,
    count,
    typeOnly: 0,
    openable: true,
    members: [],
    excludes: [],
  };
}

const GRAPH = hubGraphOf(['src/very/long/folder/name/WidgetController.ts']);

describe('sideWidth', () => {
  it('keeps the minimum for short labels and for no box', () => {
    assert.equal(sideWidth(GRAPH, [groupOf('lib', 3)]), HOT_BOX_WIDTH);
    assert.equal(sideWidth(GRAPH, []), HOT_BOX_WIDTH);
  });

  it('grows to the longest label of the side', () => {
    const label = 'src/app/[locale]';
    const width = sideWidth(GRAPH, [groupOf('lib', 3), groupOf(label, 39)]);
    assert.equal(width, 8 * `${label} · 39`.length + 20);
    assert.ok(width > HOT_BOX_WIDTH);
  });

  it('reads the name and the folder of a file box', () => {
    const file: SideBox = { kind: 'file', file: 1, typeOnly: false };
    assert.equal(sideWidth(GRAPH, [file]), 8 * 'src/very/long/folder/name'.length + 20);
  });

  it('stops at the cap', () => {
    assert.equal(sideWidth(GRAPH, [groupOf('x'.repeat(80), 3)]), HOT_BOX_MAX_WIDTH);
  });

  it('makes room for the children of an opened frame', () => {
    const file: SideBox = { kind: 'file', file: 1, typeOnly: false };
    const open: SideBox = { kind: 'open', key: 'a', label: 'a', children: [file] };
    assert.equal(sideWidth(GRAPH, [open]), 8 * ('src/very/long/folder/name'.length + 3) + 20);
  });

  it('counts the files of a frame, not its children, in the caption', () => {
    const file: SideBox = { kind: 'file', file: 1, typeOnly: false };
    const children = [file, groupOf('b', 100)];
    const open: SideBox = {
      kind: 'open',
      key: 'abcdefghijklmnopqrst',
      label: 'abcdefghijklmnopqrst',
      children,
    };
    const caption = 'abcdefghijklmnopqrst · 101'.length + 3;
    assert.equal(sideWidth(GRAPH, [open]), Math.max(8 * caption + 20, 8 * 28 + 20));
  });
});
