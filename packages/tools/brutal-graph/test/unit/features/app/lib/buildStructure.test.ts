import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { StructNode, Structure } from '#src/features/app/AppTypes.ts';
import { buildStructure } from '#src/features/app/lib/buildStructure.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { fixtureGraph } from '#test/support/lib/fixtureGraph.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewOf } from '#test/support/lib/viewOf.ts';

const TREE = [
  'r.ts',
  'a/x/1.ts',
  'a/x/2.ts',
  'a/x/3.ts',
  'a/x/4.ts',
  'a/x/5.ts',
  'a/y/1.ts',
  'a/y/2.ts',
  'a/y/3.ts',
  'a/y/4.ts',
  'a/y/5.ts',
  'b/1.ts',
  'b/2.ts',
  'b/3.ts',
  'b/c/1.ts',
  'a/x/z/1.ts',
];

function nodesOf(node: StructNode): StructNode[] {
  if (node.kind === 'dir' && node.open) {
    return [node, ...node.children.flatMap(nodesOf)];
  }
  return [node];
}

function openPaths(structure: Structure): string[] {
  return nodesOf(structure.root)
    .flatMap((node) => (node.kind === 'dir' && node.open ? [node.path] : []))
    .toSorted((left, right) => left.localeCompare(right));
}

function structureOf(graph: Graph, cwd: string, expanded: string[], collapsed: string[]) {
  const { index } = viewOf(graph, { cwd });
  return buildStructure(graph, index, {
    cwd,
    overrides: { expanded: new Set(expanded), collapsed: new Set(collapsed) },
    budget: 6,
  });
}

function fileIndex(graph: Graph, path: string): number {
  return graph.files.findIndex((file) => file.path === path);
}

function parentKeyOf(structure: Structure, key: string): string | undefined {
  return nodesOf(structure.root).find(
    (node) => node.kind === 'dir' && node.open && node.children.some((child) => child.key === key),
  )?.key;
}

describe('buildStructure', () => {
  it('opens breadth-first smallest-first under the budget', () => {
    const structure = structureOf(syntheticGraph(TREE, []), '', [], []);
    assert.deepEqual(openPaths(structure), ['', 'a']);
    assert.equal(structure.leaves, 4);
    assert.equal(structure.leafOf.get(1), 'd:a/x');
    assert.equal(structure.leafOf.get(15), 'd:a/x');
    assert.equal(structure.leafOf.get(14), 'd:b');
  });

  it('respects expanded beyond the budget', () => {
    const structure = structureOf(syntheticGraph(TREE, []), '', ['b'], []);
    assert.deepEqual(openPaths(structure), ['', 'a', 'b']);
    assert.equal(structure.leaves, 7);
  });

  it('never opens a collapsed folder', () => {
    const structure = structureOf(syntheticGraph(TREE, []), '', ['a'], ['a']);
    assert.deepEqual(openPaths(structure), ['', 'b', 'b/c']);
    const collapsedA = nodesOf(structure.root).find((node) => node.key === 'd:a');
    assert.deepEqual(collapsedA, {
      kind: 'dir',
      key: 'd:a',
      path: 'a',
      open: false,
      files: 11,
      dirs: 2,
    });
    assert.equal(structure.leafOf.get(15), 'd:a');
  });

  it('keeps same-named files in sibling folders distinct', async () => {
    const graph = await fixtureGraph();
    const { structure } = viewOf(graph);
    const one = fileIndex(graph, 'same/one/index.ts');
    const two = fileIndex(graph, 'same/two/index.ts');
    const odd = fileIndex(graph, 'my comp/données/v1.2.ts');
    assert.equal(structure.leafOf.get(one), `f:${one}`);
    assert.equal(structure.leafOf.get(two), `f:${two}`);
    assert.notEqual(one, two);
    assert.equal(parentKeyOf(structure, `f:${one}`), 'd:same/one');
    assert.equal(parentKeyOf(structure, `f:${two}`), 'd:same/two');
    assert.equal(parentKeyOf(structure, `f:${odd}`), 'd:my comp/données');
    assert.equal(parentKeyOf(structure, 'd:my comp/données'), 'd:my comp');
  });

  it('shows every direct file of a flat folder even above the budget and opens no box', () => {
    const paths = [
      ...Array.from(
        { length: 300 },
        (_, position) => `flat/f${String(position).padStart(3, '0')}.ts`,
      ),
      'flat/sub/x.ts',
    ];
    const { structure } = viewOf(syntheticGraph(paths, []), { cwd: 'flat', budget: 60 });
    const children = structure.root.children;
    assert.equal(children.filter((child) => child.kind === 'file').length, 300);
    assert.deepEqual(children[0], {
      kind: 'dir',
      key: 'd:flat/sub',
      path: 'flat/sub',
      open: false,
      files: 1,
      dirs: 0,
    });
    assert.deepEqual(openPaths(structure), ['flat']);
    assert.equal(structure.leaves, 301);
  });

  it('groups outside files at the first diverging segment', async () => {
    const graph = await fixtureGraph();
    const { structure } = viewOf(graph, { cwd: 'apps/web' });
    const math = fileIndex(graph, 'libs/core/src/math.ts');
    const index = fileIndex(graph, 'libs/core/src/index.ts');
    assert.equal(structure.cwd, 'apps/web');
    assert.equal(structure.root.key, 'd:apps/web');
    assert.equal(structure.leafOf.has(math), false);
    assert.deepEqual(structure.ext, [
      {
        kind: 'ext',
        key: 'o:libs',
        group: 'libs',
        side: 'out',
        isFile: false,
        files: [index, math],
      },
    ]);
  });

  it('groups importers of the folder on the in side', () => {
    const graph = syntheticGraph(
      ['apps/web/a.ts', 'apps/web2/b.ts', 'apps/tool.ts', 'libs/x.ts'],
      [
        ['apps/web2/b.ts', 'apps/web/a.ts'],
        ['apps/tool.ts', 'apps/web/a.ts'],
      ],
    );
    const { structure } = viewOf(graph, { cwd: 'apps/web' });
    assert.deepEqual(structure.ext, [
      {
        kind: 'ext',
        key: 'i:apps/tool.ts',
        group: 'apps/tool.ts',
        side: 'in',
        isFile: true,
        files: [2],
      },
      {
        kind: 'ext',
        key: 'i:apps/web2',
        group: 'apps/web2',
        side: 'in',
        isFile: false,
        files: [1],
      },
    ]);
    assert.equal(structure.leafOf.get(3), undefined);
  });

  it('puts a file both imported and importing on both sides without a leaf', () => {
    const graph = syntheticGraph(
      ['apps/web/a.ts', 'libs/x.ts'],
      [
        ['apps/web/a.ts', 'libs/x.ts'],
        ['libs/x.ts', 'apps/web/a.ts'],
      ],
    );
    const { structure } = viewOf(graph, { cwd: 'apps/web' });
    assert.deepEqual(structure.ext, [
      { kind: 'ext', key: 'i:libs', group: 'libs', side: 'in', isFile: false, files: [1] },
      { kind: 'ext', key: 'o:libs', group: 'libs', side: 'out', isFile: false, files: [1] },
    ]);
    assert.deepEqual([...structure.leafOf.entries()], [[0, 'f:0']]);
  });

  it('gives hidden tests no leaf', async () => {
    const graph = await fixtureGraph();
    const test = fileIndex(graph, 'libs/core/test/math.test.ts');
    assert.equal(viewOf(graph).structure.leafOf.has(test), false);
    assert.equal(viewOf(graph, { hideTests: false }).structure.leafOf.get(test), `f:${test}`);
  });

  it('gives every open box a non-empty name', async () => {
    const { structure } = viewOf(await fixtureGraph());
    const boxes = nodesOf(structure.root).filter(
      (node) => node.kind === 'dir' && node.open && node !== structure.root,
    );
    assert.ok(boxes.length > 0);
    for (const box of boxes) {
      assert.ok(box.kind === 'dir');
      assert.notEqual(box.path.slice(box.path.lastIndexOf('/') + 1).trim(), '');
    }
    assert.equal(structure.root.key, 'd:');
  });
});
