import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { layerHostOf } from '#test/support/lib/layerHostOf.ts';
import { INACTIVE_TEXTS, NO_LAYERS, CHANGES_VIEW_ID } from '#src/features/app/configs/AppConfig.ts';
import { appChrome } from '#src/features/app/lib/appChrome.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { fakeScope } from '#test/support/lib/fakeLayers.ts';
import { viewOf } from '#test/support/lib/viewOf.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

const BASE = syntheticGraph(['main.ts', 'lib/a.ts'], [['main.ts', 'lib/a.ts']]);
const GRAPH: Graph = {
  ...BASE,
  files: BASE.files.map((file, index) => (index === 0 ? { ...file, content: 'code' } : file)),
};

function chromeOf(changes: Parameters<typeof viewStateOf>[0], scope = NO_LAYERS) {
  const state = viewStateOf(changes);
  const view = viewOf(GRAPH, {
    cwd: state.cwd,
    ...(state.selected === null ? {} : { selected: state.selected }),
  });
  return appChrome(GRAPH, state, view, {
    title: 'brutal-graph',
    layers: layerHostOf(GRAPH, state, scope),
  });
}

describe('appChrome', () => {
  it('describes the header, the trail and the tree of the current folder', () => {
    const chrome = chromeOf({ cwd: 'lib', treeOpen: new Set(['lib']) });
    assert.deepEqual(chrome.header, { stats: '2 fichiers · 1 imports', figures: [] });
    assert.deepEqual(chrome.settings, {
      open: false,
      hideInactive: false,
      inactiveText: INACTIVE_TEXTS.focus,
      hideTests: true,
      externals: chrome.settings.externals,
    });
    assert.deepEqual(
      chrome.trail.crumbs.map((crumb) => crumb.label),
      ['brutal-graph', 'lib'],
    );
    assert.equal(chrome.tree.label, 'Arborescence');
    assert.deepEqual(
      chrome.tree.entries.map((entry) => entry.label),
      ['lib/', 'a.ts', 'main.ts'],
    );
  });

  it('reports the settings panel state and the display options', () => {
    const chrome = chromeOf({ showSettings: true, hideTests: false, hideInactive: true });
    assert.deepEqual(chrome.settings, {
      open: true,
      hideInactive: true,
      inactiveText: INACTIVE_TEXTS.focus,
      hideTests: false,
      externals: chrome.settings.externals,
    });
  });

  it('words the inactive option for what the changes view hides', () => {
    const state = viewStateOf({});
    const view = viewOf(GRAPH, { cwd: state.cwd });
    const scope = { ...NO_LAYERS, view: CHANGES_VIEW_ID };
    const chrome = appChrome(GRAPH, state, view, {
      title: 'x',
      layers: layerHostOf(GRAPH, state, scope),
    });
    assert.equal(chrome.settings.inactiveText, INACTIVE_TEXTS.changes);
    assert.equal(INACTIVE_TEXTS.changes.label, 'Masquer les fichiers inchangés');
  });

  it('names the root crumb after the given title', () => {
    const state = viewStateOf({});
    const view = viewOf(GRAPH, { cwd: state.cwd });
    const named = appChrome(GRAPH, state, view, {
      title: 'owner/repo',
      layers: layerHostOf(GRAPH, state),
    });
    assert.equal(named.trail.crumbs[0]?.label, 'owner/repo');
  });

  it('tells when the search matches nothing, and only then', () => {
    assert.equal(chromeOf({ query: 'zzz' }).tree.emptyText, 'Aucun résultat');
    assert.equal(chromeOf({ query: '  ' }).tree.emptyText, null);
    assert.equal(chromeOf({ query: 'a.ts' }).tree.emptyText, null);
    assert.equal(chromeOf({}).tree.emptyText, null);
  });

  it('shows the depth bar and the file source only for a selection', () => {
    const idle = chromeOf({});
    assert.equal(idle.depth, null);
    assert.equal(idle.info.source, null);
    const chrome = chromeOf({ selected: 'f:0' });
    assert.equal(chrome.depth?.text, '↓ 1 niv. · ↑ 0 niv.');
    assert.equal(chrome.info.kind, 'Fichier · logique');
    assert.deepEqual(chrome.info.source, { path: 'main.ts', content: 'code' });
    assert.deepEqual(chromeOf({ selected: 'f:1' }).info.source, {
      path: 'lib/a.ts',
      content: null,
    });
  });

  it('keeps the base legend with no layer and appends the active layer entries', () => {
    const base = chromeOf({}).legend;
    assert.deepEqual(chromeOf({}, fakeScope()).legend, base);
    assert.deepEqual(chromeOf({ layer: 'a' }, fakeScope()).legend, [
      ...base,
      { label: 'marqué par A', swatch: 'bg-swatch-a' },
    ]);
    assert.deepEqual(chromeOf({ layer: 'b' }, fakeScope()).legend, [
      ...base,
      { label: 'marqué par B', swatch: 'bg-swatch-b' },
    ]);
  });

  it('adds the details sections of the active layer to the info panel', () => {
    const base = chromeOf({}).info.lists;
    const lists = chromeOf({ layer: 'a' }, fakeScope()).info.lists;
    assert.equal(lists.length, base.length + 1);
    assert.equal(lists.at(-1)?.label, 'Détail A');
    assert.deepEqual(chromeOf({ layer: 'b' }, fakeScope()).info.lists, base);
  });

  it('adds the header figures of the active layer', () => {
    assert.deepEqual(chromeOf({ layer: 'a' }, fakeScope()).header.figures, [
      { label: 'Repères', value: '4' },
    ]);
    assert.deepEqual(chromeOf({ layer: 'b' }, fakeScope()).header.figures, []);
    assert.deepEqual(chromeOf({}, fakeScope()).header.figures, []);
  });

  it('lists the controls of the active layer in the picker', () => {
    assert.equal(chromeOf({ layer: 'a' }, fakeScope()).layers?.controls[0]?.label, 'Seulement A');
    assert.deepEqual(chromeOf({ layer: 'b' }, fakeScope()).layers?.controls, []);
    assert.deepEqual(chromeOf({}, fakeScope()).layers?.controls, []);
  });

  it('has no layer picker when no layer supports the view', () => {
    assert.equal(chromeOf({}).layers, null);
    assert.equal(chromeOf({}, fakeScope('other')).layers, null);
  });

  it('offers none then every supported layer, checking the active one', () => {
    const picker = chromeOf({ layer: 'b' }, fakeScope()).layers;
    assert.equal(picker?.label, 'Calque');
    assert.deepEqual(
      picker?.choices.map((choice) => [choice.id, choice.label, choice.checked]),
      [
        [null, 'Aucun', false],
        ['a', 'Calque A', false],
        ['b', 'Calque B', true],
      ],
    );
    assert.equal(chromeOf({}, fakeScope()).layers?.choices[0]?.checked, true);
  });

  it('reports the shown external kinds in the settings', () => {
    const off = chromeOf({}).settings.externals;
    assert.equal(off.checked, false);
    assert.deepEqual(
      off.filters.map((filter) => filter.checked),
      [false, false, false],
    );
    const on = chromeOf({ ext: ['package'] }).settings.externals;
    assert.equal(on.checked, true);
    assert.deepEqual(
      on.filters.map((filter) => [filter.kind, filter.checked]),
      [
        ['package', true],
        ['builtin', false],
        ['http', false],
      ],
    );
  });
});
