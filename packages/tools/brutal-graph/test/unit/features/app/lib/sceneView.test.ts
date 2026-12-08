import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { FitFrame, SceneView, ViewState } from '#src/features/app/AppTypes.ts';
import { sceneView } from '#src/features/app/lib/sceneView.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { layerHostOf } from '#test/support/lib/layerHostOf.ts';
import { fakeScope } from '#test/support/lib/fakeLayers.ts';
import { sampleExternalGraph } from '#test/support/lib/externalGraph.ts';
import { fitZoomOf } from '#test/support/lib/fitZoomOf.ts';
import { changesOverlayOf } from '#test/support/lib/changesOverlayOf.ts';
import { changesModelOf } from '#test/support/lib/changesModelOf.ts';
import { fixtureGraph } from '#test/support/lib/fixtureGraph.ts';
import { largeTree } from '#test/support/lib/largeTree.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

const GRAPH = syntheticGraph(
  [
    'app/main.ts',
    'app/ui/Button.tsx',
    'app/ui/Card.tsx',
    'lib/a.ts',
    'lib/b.ts',
    'lib/deep/c.ts',
    'other/x.ts',
  ],
  [
    ['app/main.ts', 'app/ui/Button.tsx'],
    ['app/main.ts', 'lib/a.ts'],
    ['lib/a.ts', 'lib/b.ts'],
    ['lib/b.ts', 'lib/deep/c.ts'],
    ['other/x.ts', 'lib/a.ts'],
    ['app/ui/Button.tsx', 'lib/b.ts'],
    ['app/ui/Card.tsx', 'lib/b.ts'],
  ],
);

const DEEP_COLLAPSED: Partial<ViewState> = { collapsed: new Set(['lib/deep']) };

function viewOf(changes: Partial<ViewState>, graph: Graph = GRAPH): SceneView {
  return sceneView(graph, viewStateOf(changes), null);
}

function unnamed(view: SceneView): string[] {
  return [
    ...view.model.boxes.filter((box) => box.label.replace('/', '').trim() === ''),
    ...view.model.nodes.filter((node) => node.label.trim() === ''),
  ].map((item) => item.key);
}

function found<T extends { key: string }>(items: T[], key: string): T {
  const item = items.find((candidate) => candidate.key === key);
  assert.ok(item, `no item ${key}`);
  return item;
}

function toneOfEdge(view: SceneView, edge: string): string | undefined {
  return view.model.edges.find((stroke) => stroke.edge === edge)?.tone;
}

const STAGE: FitFrame = {
  size: { w: 1600, h: 1000 },
  insets: { top: 24, bottom: 150, left: 24, right: 24 },
};

describe('sceneView', () => {
  it('opens only the folders that stay readable once the stage is known', () => {
    const tree = largeTree();
    const crowded = viewOf({}, tree);
    assert.ok(fitZoomOf(crowded, STAGE) < 0.6);
    const root = viewOf({ frame: STAGE }, tree);
    assert.ok(fitZoomOf(root, STAGE) >= 0.6);
    assert.ok(root.structure.leaves < crowded.structure.leaves);
    assert.ok(root.model.nodes.every((node) => node.key.startsWith('d:')));
  });

  it('keeps a folder the user expanded open on a known stage', () => {
    const view = viewOf({ frame: STAGE, expanded: new Set(['pkg0', 'pkg0/mod0']) }, largeTree());
    assert.ok(view.model.boxes.some((box) => box.key === 'd:pkg0/mod0'));
  });

  it('names every box and node of the scene', async () => {
    const fixture = await fixtureGraph();
    const views = [
      ...['', 'lib', 'app/ui', 'other'].map((cwd) => viewOf({ cwd, ...DEEP_COLLAPSED })),
      ...['', 'apps/web', 'libs/core'].map((cwd) => viewOf({ cwd }, fixture)),
      ...['', 'pkg2', 'pkg2/mod3'].map((cwd) => viewOf({ cwd }, largeTree())),
    ];
    for (const view of views) {
      assert.ok(view.model.boxes.length + view.model.nodes.length > 0);
      assert.deepEqual(unnamed(view), []);
    }
  });

  it('labels the root box at the repository root with the repository label', () => {
    const root = found(viewOf({}).model.boxes, 'd:');
    assert.equal(root.label, 'synthetic/');
    assert.equal(root.root, true);
    assert.equal(root.headTitle, 'Dossier courant');
    assert.equal(root.title, 'synthetic/ — 7 fichiers');
  });

  it('describes a sub-folder box with its count and its titles', () => {
    const box = found(viewOf(DEEP_COLLAPSED).model.boxes, 'd:lib');
    assert.equal(box.label, 'lib/');
    assert.equal(box.count, '3');
    assert.equal(box.root, false);
    assert.equal(box.title, 'synthetic/lib/ — 3 fichiers');
    assert.equal(
      box.headTitle,
      'Clic pour sélectionner · ▾ pour replier · double-clic pour entrer',
    );
  });

  it('gives open sub-folders a ▾ caret and collapsed folders a ▸ caret', () => {
    const view = viewOf(DEEP_COLLAPSED);
    const carets = new Map(view.model.carets.map((caret) => [caret.key, caret]));
    assert.equal(carets.has('d:'), false);
    assert.deepEqual(
      { open: carets.get('d:lib')?.open, label: carets.get('d:lib')?.label },
      { open: true, label: 'Replier lib/' },
    );
    const deep = view.scene.byKey.get('d:lib/deep');
    assert.ok(deep);
    assert.deepEqual(carets.get('d:lib/deep'), {
      key: 'd:lib/deep',
      path: 'lib/deep',
      open: false,
      label: 'Ouvrir deep/',
      x: deep.rect.x + deep.rect.w - 32,
      y: deep.rect.y + 4,
      selected: false,
    });
  });

  it('describes files, collapsed folders and outside groups', () => {
    const view = viewOf(DEEP_COLLAPSED);
    const file = found(view.model.nodes, 'f:3');
    assert.deepEqual(
      [file.kind, file.label, file.meta, file.sub, file.role, file.title],
      ['file', 'a.ts', '↓1 ↑2', null, 'module', 'synthetic/lib/a.ts'],
    );
    const deep = found(view.model.nodes, 'd:lib/deep');
    assert.deepEqual(
      [deep.kind, deep.label, deep.sub, deep.folder, deep.title],
      [
        'dir',
        'deep/',
        '1 fichier',
        true,
        'synthetic/lib/deep/ — ▸ pour ouvrir · double-clic pour entrer',
      ],
    );
    const outside = found(viewOf({ cwd: 'lib' }).model.nodes, 'i:app');
    assert.deepEqual(
      [outside.kind, outside.label, outside.meta, outside.sub, outside.folder, outside.title],
      [
        'ext',
        'app/',
        'utilise ↑',
        'extérieur · 3 fichiers',
        true,
        'synthetic/app/ — hors du dossier courant',
      ],
    );
  });

  it('marks the items holding a file whose path matches the search', () => {
    const view = viewOf({ ...DEEP_COLLAPSED, query: ' DEEP/C ' });
    const matched = [...view.model.boxes, ...view.model.nodes]
      .filter((item) => item.match)
      .map((item) => item.key)
      .toSorted();
    assert.deepEqual(matched, ['d:', 'd:lib', 'd:lib/deep']);
    const outside = viewOf({ cwd: 'lib', query: 'button' }).model.nodes;
    assert.equal(found(outside, 'i:app').match, true);
    assert.equal(found(outside, 'f:3').match, false);
  });

  it('marks nothing without a search', () => {
    const view = viewOf(DEEP_COLLAPSED);
    assert.equal(
      [...view.model.boxes, ...view.model.nodes].some((item) => item.match),
      false,
    );
  });

  it('draws one plain edge per visible link without a selection', () => {
    const view = viewOf({ collapsed: new Set(['app/ui']) });
    assert.equal(toneOfEdge(view, 'd:app/ui|f:4'), 'plain');
    assert.equal(toneOfEdge(view, 'f:3|f:4'), 'plain');
    assert.equal(
      new Set(view.model.edges.map((stroke) => stroke.edge)).size,
      view.model.edges.length,
    );
  });

  it('colours direct edges, chain edges and dims the rest around a selection', () => {
    const view = viewOf({ ...DEEP_COLLAPSED, selected: 'f:3', depth: 2 });
    assert.equal(toneOfEdge(view, 'f:3|f:4'), 'direct');
    assert.equal(toneOfEdge(view, 'f:4|d:lib/deep'), 'chain');
    assert.equal(toneOfEdge(view, 'f:1|f:4'), 'dim');
  });

  it('dims items outside the focus but keeps the boxes that hold a lit item', () => {
    const view = viewOf({ ...DEEP_COLLAPSED, selected: 'f:3', depth: 1 });
    assert.equal(found(view.model.nodes, 'f:3').selected, true);
    assert.equal(found(view.model.nodes, 'f:3').dim, false);
    assert.equal(found(view.model.nodes, 'f:4').dim, false);
    assert.equal(found(view.model.nodes, 'd:lib/deep').dim, true);
    assert.equal(found(view.model.nodes, 'f:2').dim, true);
    assert.equal(found(view.model.boxes, 'd:lib').dim, false);
    assert.equal(found(view.model.boxes, 'd:app/ui').dim, true);
    assert.equal(found(viewOf(DEEP_COLLAPSED).model.nodes, 'f:2').dim, false);
  });

  it('hides inactive items and their edges when asked', () => {
    const view = viewOf({ ...DEEP_COLLAPSED, selected: 'f:3', depth: 1, hideInactive: true });
    assert.equal(view.scene.byKey.has('f:2'), false);
    assert.equal(
      view.model.nodes.some((node) => node.key === 'f:2'),
      false,
    );
    assert.equal(toneOfEdge(view, 'f:4|d:lib/deep'), undefined);
    assert.notEqual(toneOfEdge(view, 'f:3|f:4'), undefined);
  });

  it('fits the whole scene without a focus and the padded lit items with one', () => {
    const plain = viewOf(DEEP_COLLAPSED);
    assert.deepEqual(plain.fit, { x: 0, y: 0, w: plain.scene.width, h: plain.scene.height });
    const focused = viewOf({ ...DEEP_COLLAPSED, selected: 'd:lib/deep', depth: 1 });
    const lit = ['d:lib/deep', 'f:4'].map((key) => focused.scene.byKey.get(key)?.rect);
    const [deep, file] = lit;
    assert.ok(deep && file);
    const left = Math.min(deep.x, file.x);
    const top = Math.min(deep.y, file.y);
    assert.deepEqual(focused.fit, {
      x: left - 30,
      y: top - 30,
      w: Math.max(deep.x + deep.w, file.x + file.w) - left + 60,
      h: Math.max(deep.y + deep.h, file.y + file.h) - top + 60,
    });
    const hidden = viewOf({ ...DEEP_COLLAPSED, selected: 'f:3', hideInactive: true });
    assert.deepEqual(hidden.fit, { x: 0, y: 0, w: hidden.scene.width, h: hidden.scene.height });
  });

  it('decorates a layer while on and gives the plain scene back once off', () => {
    const plain = viewOf(DEEP_COLLAPSED);
    const base = viewStateOf({ ...DEEP_COLLAPSED, layer: 'a' });
    const on = sceneView(GRAPH, base, layerHostOf(GRAPH, base, fakeScope()).active);
    assert.deepEqual(found(on.model.nodes, 'f:0').decoration, {
      className: 'bg-layer-a',
      intensity: 0.5,
    });
    assert.deepEqual(found(on.model.nodes, 'd:lib/deep').badge, {
      className: 'bg-badge-a',
      text: '2',
    });
    assert.ok(on.model.edges.every((stroke) => stroke.decoration?.className === 'bg-layer-a-edge'));
    const offState = { ...base, layer: null };
    const off = sceneView(GRAPH, offState, layerHostOf(GRAPH, offState, fakeScope()).active);
    assert.deepEqual(off, plain);
    assert.ok(plain.model.nodes.every((node) => node.decoration === null && node.badge === null));
  });
});

describe('sceneView with external dependencies', () => {
  const graph = sampleExternalGraph();
  const ALL = ['package', 'builtin', 'http'];

  it('is identical to the plain view while the externals are off', () => {
    const plain = viewOf({}, graph);
    const off = viewOf({ ext: [] }, graph);
    assert.deepEqual(off.model, plain.model);
    assert.equal(
      plain.model.nodes.some((node) => node.kind === 'dep'),
      false,
    );
  });

  it('draws one node per external with a shape per kind and a French label', () => {
    const nodes = viewOf({ ext: ALL }, graph).model.nodes.filter((node) => node.kind === 'dep');
    assert.deepEqual(
      nodes.map((node) => [node.key, node.label, node.variant, node.sub]),
      [
        ['x:package:react', 'react', 'dep-package', 'paquet · 3 fichiers'],
        ['x:builtin:node:fs', 'node:fs', 'dep-builtin', 'module Node · 1 fichier'],
        ['x:http:api.github.com', 'api.github.com', 'dep-http', 'origine HTTP · 1 fichier'],
        ['x:http:/api', '/api', 'dep-http', 'même origine · 1 fichier'],
        ['x:http:?', 'cible inconnue', 'dep-unknown', 'appel réseau sans cible · 1 fichier'],
      ],
    );
  });

  it('draws an edge from a collapsed folder to the external its files use', () => {
    const view = viewOf({ ext: ALL, collapsed: new Set(['lib']) }, graph);
    assert.ok(view.model.edges.some((edge) => edge.edge === 'd:lib|x:package:react'));
  });

  it('marks the files that call an unknown target', () => {
    const view = viewOf({ ext: ALL }, graph);
    assert.equal(found(view.model.nodes, 'f:2').badge?.text, '?');
    assert.equal(found(view.model.nodes, 'f:1').badge, null);
    assert.match(found(view.model.nodes, 'f:2').title, /cible réseau inconnue/u);
    assert.equal(found(viewOf({ ext: ['package'] }, graph).model.nodes, 'f:2').badge, null);
  });

  it('lights the external and its files when one is selected', () => {
    const view = viewOf({ ext: ALL, selected: 'x:package:react' }, graph);
    assert.equal(found(view.model.nodes, 'x:package:react').selected, true);
    assert.equal(found(view.model.nodes, 'f:0').dim, false);
    assert.equal(found(view.model.nodes, 'x:builtin:node:fs').dim, true);
  });

  it('keeps the budget of Éléments to the files and folders', () => {
    const plain = viewOf({}, graph);
    const shown = viewOf({ ext: ALL }, graph);
    assert.equal(shown.structure.leaves, plain.structure.leaves);
  });
});

describe('sceneView with ghosts', () => {
  const model = changesModelOf();
  function withGhosts(changes: Partial<ViewState>): SceneView {
    return sceneView(model.graph, viewStateOf(changes), null, changesOverlayOf(model));
  }
  function without(changes: Partial<ViewState>): SceneView {
    return sceneView(model.graph, viewStateOf(changes), null);
  }

  it('draws the removed file as a node', () => {
    const labels = withGhosts({}).model.nodes.map((node) => node.key);
    assert.ok(labels.includes('f:4'));
    assert.ok(
      !without({})
        .model.nodes.map((node) => node.key)
        .includes('f:4'),
    );
  });

  it('reaches the same files as without the ghosts', () => {
    const [on, off] = [withGhosts({ selected: 'f:0' }), without({ selected: 'f:0' })];
    assert.equal(on.focus?.backwardCount, off.focus?.backwardCount);
    assert.equal(on.focus?.forwardCount, off.focus?.forwardCount);
  });

  it('counts the imports of a file without the ghost edges', () => {
    function metaOf(view: SceneView): string | undefined {
      return view.model.nodes.find((node) => node.key === 'f:0')?.meta;
    }
    assert.equal(metaOf(withGhosts({})), metaOf(without({})));
  });

  it('finds no import path through a ghost edge', () => {
    const view = withGhosts({ selected: 'f:3', target: 'f:0' });
    assert.ok(!view.model.nodes.some((node) => node.onPath));
  });
});

describe('sceneView of the changes with the unchanged files hidden', () => {
  const base = {
    paths: ['a.ts', 'b.ts', 'c.ts'],
    edges: [['a.ts', 'b.ts']] as Array<[string, string]>,
  };
  const head = {
    paths: ['a.ts', 'b.ts', 'c.ts', 'n.ts'],
    edges: [
      ['a.ts', 'b.ts'],
      ['n.ts', 'a.ts'],
    ] as Array<[string, string]>,
  };
  const model = changesModelOf(base, head, []);
  const overlay = changesOverlayOf(model);

  function viewWith(changes: Partial<ViewState>): SceneView {
    return sceneView(model.graph, viewStateOf(changes), null, overlay);
  }

  it('draws only the touched files', () => {
    const keys = viewWith({ hideInactive: true }).model.nodes.map((node) => node.key);
    assert.deepEqual(keys.toSorted(), ['f:0', 'f:3']);
  });

  it('draws the unchanged files too once they are shown', () => {
    const keys = viewWith({ hideInactive: false }).model.nodes.map((node) => node.key);
    assert.deepEqual(keys.toSorted(), ['f:0', 'f:1', 'f:2', 'f:3']);
  });

  it('does not let the selection prune what is shown, nor change the fit', () => {
    const view = viewWith({ hideInactive: true, selected: 'f:3', depth: 1 });
    assert.equal(view.focusPrunes, false);
    assert.deepEqual(
      [...view.scene.byKey.keys()].filter((key) => key.startsWith('f:')).toSorted(),
      ['f:0', 'f:3'],
    );
  });
});
