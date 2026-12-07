import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { appChrome } from '#src/features/app/lib/appChrome.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewOf } from '#test/support/lib/viewOf.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

const BASE = syntheticGraph(['main.ts', 'lib/a.ts'], [['main.ts', 'lib/a.ts']]);
const GRAPH: Graph = {
  ...BASE,
  files: BASE.files.map((file, index) => (index === 0 ? { ...file, content: 'code' } : file)),
};

function chromeOf(changes: Parameters<typeof viewStateOf>[0]) {
  const state = viewStateOf(changes);
  const view = viewOf(GRAPH, {
    cwd: state.cwd,
    ...(state.selected === null ? {} : { selected: state.selected }),
  });
  return appChrome(GRAPH, state, view, 'brutal-graph');
}

describe('appChrome', () => {
  it('describes the header, the trail and the tree of the current folder', () => {
    const chrome = chromeOf({ cwd: 'lib', treeOpen: new Set(['lib']) });
    assert.deepEqual(chrome.header, {
      title: 'brutal-graph',
      subtitle: 'synthetic · 2 fichiers · 1 imports',
    });
    assert.deepEqual(chrome.settings, { open: false, hideInactive: false, hideTests: true });
    assert.deepEqual(
      chrome.trail.crumbs.map((crumb) => crumb.label),
      ['synthetic', 'lib'],
    );
    assert.equal(chrome.tree.label, 'Arborescence');
    assert.deepEqual(
      chrome.tree.entries.map((entry) => entry.label),
      ['lib/', 'a.ts', 'main.ts'],
    );
  });

  it('reports the settings panel state and the display options', () => {
    const chrome = chromeOf({ showSettings: true, hideTests: false, hideInactive: true });
    assert.deepEqual(chrome.settings, { open: true, hideInactive: true, hideTests: false });
  });

  it('never repeats the project label in the header', () => {
    const state = viewStateOf({});
    const view = viewOf(GRAPH, { cwd: state.cwd });
    const same = appChrome(GRAPH, state, view, 'synthetic');
    assert.deepEqual(same.header, { title: 'synthetic', subtitle: '2 fichiers · 1 imports' });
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
});
