import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HOT_MAX_BOXES } from '#src/features/app/configs/AppConfig.ts';
import type { Neighbour, SideBox } from '#src/features/app/AppTypes.ts';
import { arrangeSide } from '#src/features/app/lib/arrangeSide.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { hubGraph, hubGraphOf } from '#test/support/lib/hubGraph.ts';
import { hubImporters } from '#test/support/lib/hubImporters.ts';

function filesIn(folder: string, count: number): string[] {
  const prefix = folder === '' ? '' : `${folder}/`;
  return Array.from({ length: count }, (_, index) => `${prefix}m${index}.ts`);
}

function arrange(paths: string[], opened: string[] = []): { boxes: SideBox[]; graph: Graph } {
  const graph = hubGraphOf(paths);
  return { boxes: arrangeSide(graph, hubImporters(graph), new Set(opened)), graph };
}

function groupsOf(boxes: SideBox[]): Array<Extract<SideBox, { kind: 'group' }>> {
  return boxes.flatMap((box) => (box.kind === 'group' ? [box] : []));
}

function pathsOf(graph: Graph, boxes: SideBox[]): string[] {
  return boxes.flatMap((box) => (box.kind === 'file' ? [graph.files[box.file]?.path ?? ''] : []));
}

describe('arrangeSide', () => {
  it('tells a parent folder which child folders sit next to it', () => {
    const paths = [
      ...filesIn('src/lib', 3),
      ...filesIn('src/lib/card', 2),
      ...filesIn('src/ui', 2),
    ];
    const { boxes } = arrange(paths);
    const byKey = new Map(groupsOf(boxes).map((group) => [group.key, group.excludes]));
    assert.deepEqual(byKey.get('src/lib'), ['card']);
    assert.deepEqual(byKey.get('src/lib/card'), []);
    assert.deepEqual(byKey.get('src/ui'), []);
  });

  it('groups neighbours by their folder with distinct counts', () => {
    const { boxes } = arrange(['a', 'b', 'c'].flatMap((folder) => filesIn(`lib/${folder}`, 2)));
    assert.deepEqual(
      groupsOf(boxes).map((group) => group.count),
      [2, 2, 2],
    );
    assert.equal(boxes.length, 3);
  });

  it('groups the importers of a hub graph by folder', () => {
    const graph = hubGraph([2, 3]);
    const importers = hubImporters(graph);
    assert.deepEqual(
      groupsOf(arrangeSide(graph, importers, new Set())).map((group) => group.count),
      [3, 2],
    );
  });

  it('merges the smallest deepest folders into their parent one at a time', () => {
    const paths = Array.from({ length: 12 }, (_, index) => `app/f${index + 1}/m.ts`);
    const { boxes } = arrange(paths);
    assert.equal(boxes.length, 8);
    assert.equal(boxes.filter((box) => box.kind === 'file').length, 7);
    const [group] = groupsOf(boxes);
    assert.equal(group?.key, 'app');
    assert.equal(group?.count, 5);
  });

  it('merges 30 sibling folders into their parent', () => {
    const paths = Array.from({ length: 30 }, (_, index) => `lib/s${index + 1}/m.ts`);
    const { boxes } = arrange(paths);
    assert.equal(boxes.filter((box) => box.kind === 'file').length, 7);
    assert.equal(groupsOf(boxes)[0]?.count, 23);
  });

  it('opens a group with more than 8 files into 7 files and an autres box', () => {
    const paths = Array.from({ length: 30 }, (_, index) => `lib/s${index + 1}/m.ts`);
    const { boxes } = arrange(paths, ['lib']);
    const open = boxes.find((box) => box.kind === 'open');
    assert.equal(open?.kind === 'open' ? open.children.length : 0, 8);
    const children = open?.kind === 'open' ? open.children : [];
    assert.equal(children.filter((box) => box.kind === 'file').length, 7);
    const [others] = groupsOf(children);
    assert.equal(others?.label, 'autres (16 dossiers)');
    assert.equal(others?.key, 'lib/…');
    assert.equal(others?.openable, true);
  });

  it('expands the top-level autres box into its merged groups', () => {
    const sizes = [6, 5, 4, 3, 2, 2, 2, 2, 2, 2, 2, 2];
    const paths = sizes.flatMap((size, index) => filesIn(`top${index}`, size));
    const { boxes } = arrange(paths);
    assert.equal(groupsOf(boxes).length, 8);
    const others = groupsOf(boxes).find((group) => group.key === '…');
    assert.equal(others?.label, 'autres (5 dossiers)');
    assert.equal(others?.count, 10);
    const opened = arrange(paths, ['…']).boxes.find((box) => box.kind === 'open');
    assert.equal(opened?.kind === 'open' ? opened.children.length : 0, 5);
  });

  it('draws a single file group as the file itself', () => {
    const { boxes, graph } = arrange(['lib/only.ts']);
    assert.deepEqual(pathsOf(graph, boxes), ['lib/only.ts']);
  });

  it('gathers root files into racine', () => {
    const { boxes } = arrange(['x.ts', 'y.ts']);
    const [group] = groupsOf(boxes);
    assert.equal(group?.label, 'racine');
    assert.equal(group?.key, '');
    assert.equal(group?.count, 2);
  });

  it('shows 7 files and a non-openable rest when one big folder is opened', () => {
    const paths = filesIn('big', 200);
    const { boxes } = arrange(paths, ['big']);
    const open = boxes[0];
    const children = open?.kind === 'open' ? open.children : [];
    assert.equal(children.filter((box) => box.kind === 'file').length, 7);
    const [rest] = groupsOf(children);
    assert.equal(rest?.label, '+ 193 fichiers');
    assert.equal(rest?.count, 193);
    assert.equal(rest?.openable, false);
  });

  it('ignores an opened key that is not openable', () => {
    const { boxes } = arrange(filesIn('big', 200), ['big', 'big/+']);
    const open = boxes[0];
    const children = open?.kind === 'open' ? open.children : [];
    assert.equal(
      children.some((box) => box.kind === 'open'),
      false,
    );
  });

  it('returns the unopened boxes when nothing is opened', () => {
    const { boxes } = arrange(filesIn('big', 200));
    assert.equal(boxes[0]?.kind, 'group');
  });

  it('counts the type only files in a group', () => {
    const graph = hubGraphOf(filesIn('lib', 3));
    const neighbours: Neighbour[] = [
      { file: 1, typeOnly: true },
      { file: 2, typeOnly: true },
      { file: 3, typeOnly: false },
    ];
    const [group] = groupsOf(arrangeSide(graph, neighbours, new Set()));
    assert.equal(group?.typeOnly, 2);
  });

  it('collapses a chain of single sub-groups when opening', () => {
    const paths = [
      ...Array.from({ length: 8 }, (_, index) => filesIn(`t${index}`, 3)).flat(),
      ...filesIn('lib/a', 12),
    ];
    const open = arrange(paths, ['lib']).boxes.find((box) => box.kind === 'open');
    const children = open?.kind === 'open' ? open.children : [];
    assert.equal(children.filter((box) => box.kind === 'file').length, 7);
    assert.equal(groupsOf(children)[0]?.label, '+ 5 fichiers');
  });

  it('opens the top-level autres box over more than 8 merged groups', () => {
    const paths = Array.from({ length: 30 }, (_, index) => filesIn(`top${index}`, 2)).flat();
    const open = arrange(paths, ['…']).boxes.find((box) => box.kind === 'open');
    const children = open?.kind === 'open' ? open.children : [];
    assert.equal(children.length, 8);
    assert.equal(groupsOf(children).at(-1)?.key, '…/…');
  });

  it('opens an autres box nested in an opened folder', () => {
    const paths = Array.from({ length: 30 }, (_, index) => `lib/s${index + 1}/m.ts`);
    const { boxes } = arrange(paths, ['lib', 'lib/…']);
    const outer = boxes.find((box) => box.kind === 'open');
    const inner = outer?.kind === 'open' ? outer.children.find((box) => box.kind === 'open') : null;
    const children = inner?.kind === 'open' ? inner.children : [];
    assert.equal(inner?.kind === 'open' ? inner.key : '', 'lib/…');
    assert.equal(children.length, 8);
    assert.equal(groupsOf(children)[0]?.key, 'lib/…/…');
    assert.equal(groupsOf(children)[0]?.label, 'autres (9 dossiers)');
  });

  it('never shows more boxes than the cap whatever the shape', () => {
    const shapes = [
      Array.from({ length: 40 }, (_, index) => `a/b/c${index % 17}/d${index}/m.ts`),
      Array.from({ length: 25 }, (_, index) => `t${index}/x.ts`),
      Array.from({ length: 60 }, (_, index) => `r/s${index % 9}/t${index % 4}/m${index}.ts`),
      [...filesIn('', 20), ...filesIn('a/b', 30), ...filesIn('c', 12)],
    ];
    for (const paths of shapes) {
      assert.ok(arrange(paths).boxes.length <= HOT_MAX_BOXES);
    }
  });
});
