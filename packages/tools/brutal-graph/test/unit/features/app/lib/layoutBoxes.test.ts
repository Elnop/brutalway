import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { PlacedItem, Rect, Scene } from '#src/features/app/AppTypes.ts';
import { layoutBoxes } from '#src/features/app/lib/layoutBoxes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { sampleExternalGraph } from '#test/support/lib/externalGraph.ts';
import { fixtureGraph } from '#test/support/lib/fixtureGraph.ts';
import { largeTree } from '#test/support/lib/largeTree.ts';
import { overlapCount } from '#test/support/lib/overlapCount.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewOf } from '#test/support/lib/viewOf.ts';

const NO_OVERRIDES = { expanded: new Set<string>(), collapsed: new Set<string>() };

const LARGE = largeTree();

async function scenes(): Promise<Scene[]> {
  const fixture = await fixtureGraph();
  return [
    ...['', 'apps/web', 'libs/core'].map((cwd) => sceneOf(fixture, cwd)),
    ...['', 'pkg2'].map((cwd) => sceneOf(LARGE, cwd, 2000)),
  ];
}

function sceneOf(graph: Graph, cwd: string, budget?: number): Scene {
  const { structure, edges } = viewOf(graph, {
    cwd,
    overrides: NO_OVERRIDES,
    ...(budget === undefined ? {} : { budget }),
  });
  return layoutBoxes(structure, edges);
}

function contains(outer: Rect, inner: Rect): boolean {
  return (
    inner.x >= outer.x &&
    inner.y >= outer.y &&
    inner.x + inner.w <= outer.x + outer.w &&
    inner.y + inner.h <= outer.y + outer.h
  );
}

function siblingGroups(scene: Scene): PlacedItem[][] {
  return [...Map.groupBy(scene.items, (item) => item.parent).values()];
}

function placed(scene: Scene, key: string): PlacedItem {
  const item = scene.byKey.get(key);
  assert.ok(item, key);
  return item;
}

describe('layoutBoxes', () => {
  it('layoutBoxes places no sibling over another', async () => {
    const groups = (await scenes()).flatMap(siblingGroups);
    assert.ok(groups.length > 10);
    assert.deepEqual(
      groups.map(overlapCount).filter((count) => count > 0),
      [],
    );
  });

  it('layoutBoxes keeps every child inside its parent', async () => {
    for (const scene of await scenes()) {
      for (const item of scene.items.filter((candidate) => candidate.parent !== null)) {
        assert.ok(contains(placed(scene, item.parent ?? '').rect, item.rect), item.key);
        assert.equal(item.depth, placed(scene, item.parent ?? '').depth + 1);
      }
    }
  });

  it('layoutBoxes keeps every item inside the scene', async () => {
    for (const scene of await scenes()) {
      const bounds = { x: 0, y: 0, w: scene.width, h: scene.height };
      assert.ok(scene.items.every((item) => contains(bounds, item.rect)));
    }
  });

  it('layoutBoxes places every item of the structure once', () => {
    const { structure, edges } = viewOf(LARGE, { cwd: '', budget: 2000 });
    const scene = layoutBoxes(structure, edges);
    assert.equal(scene.items.length, 1 + 5 + 50 + 1500);
    assert.equal(new Set(scene.items.map((item) => item.key)).size, scene.items.length);
    assert.equal(scene.byKey.size, scene.items.length);
    assert.deepEqual(
      scene.items.filter((item) => item.parent === null).map((item) => item.key),
      ['d:'],
    );
  });

  it('layoutBoxes places i: left of the root and o: right of it', async () => {
    const all = await scenes();
    const sides = { in: 0, out: 0 };
    for (const scene of all) {
      const root = scene.items.find((item) => item.parent === null && item.kind === 'dir');
      assert.ok(root);
      for (const item of scene.items.filter((candidate) => candidate.kind === 'ext')) {
        if (item.key.startsWith('i:')) {
          sides.in += 1;
          assert.ok(item.rect.x + item.rect.w <= root.rect.x, item.key);
        } else {
          sides.out += 1;
          assert.ok(item.rect.x >= root.rect.x + root.rect.w, item.key);
        }
      }
    }
    assert.ok(sides.in > 0 && sides.out > 0);
  });

  it('layoutBoxes ranks children by longest path', () => {
    const graph = syntheticGraph(
      ['a.ts', 'b.ts', 'c.ts'],
      [
        ['a.ts', 'b.ts'],
        ['b.ts', 'c.ts'],
        ['a.ts', 'c.ts'],
      ],
    );
    const scene = sceneOf(graph, '');
    const [a, b, c] = ['f:0', 'f:1', 'f:2'].map((key) => placed(scene, key).rect);
    assert.ok(a && b && c);
    assert.ok(a.x + a.w <= b.x && b.x + b.w <= c.x);
  });

  it('layoutBoxes ranks nested leaves through their sibling boxes', () => {
    const graph = syntheticGraph(
      ['left/a.ts', 'right/b.ts', 'main.ts'],
      [
        ['main.ts', 'left/a.ts'],
        ['left/a.ts', 'right/b.ts'],
      ],
    );
    const scene = sceneOf(graph, '');
    const main = placed(scene, 'f:2').rect;
    const left = placed(scene, 'd:left').rect;
    const right = placed(scene, 'd:right').rect;
    assert.ok(main.x + main.w <= left.x && left.x + left.w <= right.x);
  });

  it('layoutBoxes survives a cycle', () => {
    const graph = syntheticGraph(
      ['a.ts', 'b.ts'],
      [
        ['a.ts', 'b.ts'],
        ['b.ts', 'a.ts'],
      ],
    );
    const scene = sceneOf(graph, '');
    assert.equal(overlapCount(scene.items.filter((item) => item.parent === 'd:')), 0);
  });

  it('layoutBoxes ignores edges whose ends are absent', () => {
    const collapsed = { expanded: new Set<string>(), collapsed: new Set(['pkg1', 'pkg2']) };
    const { structure } = viewOf(LARGE, { cwd: '', overrides: collapsed, budget: 2000 });
    const { edges } = viewOf(LARGE, { cwd: '', budget: 2000 });
    const scene = layoutBoxes(structure, edges);
    assert.ok(scene.byKey.has('d:pkg1'));
    assert.ok(!scene.byKey.has('d:pkg1/mod0'));
  });

  it('layoutBoxes lays out 1500 files under 500 ms', () => {
    const { structure, edges } = viewOf(LARGE, { cwd: '', budget: 2000 });
    const start = performance.now();
    layoutBoxes(structure, edges);
    assert.ok(performance.now() - start < 500);
  });
});

describe('layoutBoxes with external dependencies', () => {
  const graph = sampleExternalGraph();
  const ALL = ['package', 'builtin', 'http'];

  function sceneWith(deps: readonly string[], cwd = ''): Scene {
    const { structure, edges } = viewOf(graph, { cwd, deps });
    return layoutBoxes(structure, edges);
  }

  it('places every external node of the structure once, in a zone of its own', () => {
    const scene = sceneWith(ALL);
    const deps = scene.items.filter((item) => item.kind === 'dep');
    assert.equal(deps.length, 5);
    assert.equal(new Set(deps.map((item) => item.key)).size, 5);
    assert.ok(deps.every((item) => item.parent === null && item.depth === 0 && !item.open));
  });

  it('keeps the external zone right of the folders, inside the scene', () => {
    const scene = sceneWith(ALL);
    const root = placed(scene, 'd:');
    for (const item of scene.items.filter((candidate) => candidate.kind === 'dep')) {
      assert.ok(item.rect.x >= root.rect.x + root.rect.w, item.key);
      assert.ok(item.rect.x + item.rect.w <= scene.width);
    }
    assert.equal(overlapCount(scene.items.filter((item) => item.parent === null)), 0);
  });

  it('does not move the folders when the externals are toggled', () => {
    const plain = placed(sceneWith([]), 'd:').rect;
    const shown = placed(sceneWith(ALL), 'd:').rect;
    assert.deepEqual(shown, plain);
    assert.ok(sceneWith(ALL).width > sceneWith([]).width);
  });

  it('keeps the outside groups where they were', () => {
    const plain = sceneWith([], 'lib');
    const shown = sceneWith(ALL, 'lib');
    for (const key of ['d:lib', 'f:1', 'f:2']) {
      assert.deepEqual(placed(shown, key).rect, placed(plain, key).rect);
    }
  });

  it('groups the nodes of a kind together, the unknown target last', () => {
    const keys = sceneWith(ALL)
      .items.filter((item) => item.kind === 'dep')
      .toSorted((left, right) => left.rect.x - right.rect.x || left.rect.y - right.rect.y)
      .map((item) => item.key);
    assert.deepEqual(keys, [
      'x:package:react',
      'x:builtin:node:fs',
      'x:http:api.github.com',
      'x:http:/api',
      'x:http:?',
    ]);
  });
});
