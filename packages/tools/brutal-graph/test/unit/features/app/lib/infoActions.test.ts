import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { ItemKey } from '#src/features/app/AppTypes.ts';
import { infoActions } from '#src/features/app/lib/infoActions.ts';
import { sampleExternalGraph } from '#test/support/lib/externalGraph.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewOf } from '#test/support/lib/viewOf.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

const GRAPH = syntheticGraph(
  ['main.ts', 'lib/a.ts', 'lib/deep/b.ts', 'ext/z.ts'],
  [
    ['main.ts', 'lib/a.ts'],
    ['lib/a.ts', 'ext/z.ts'],
  ],
);

const UNFOCUS = { label: 'Défocaliser', action: { type: 'select', key: null }, primary: false };

function actionsOf(cwd: string, selected: ItemKey | null) {
  const { structure } = viewOf(GRAPH, {
    cwd,
    overrides: { expanded: new Set(), collapsed: new Set(['lib/deep']) },
  });
  return infoActions(structure, viewStateOf({ cwd, selected }));
}

describe('infoActions', () => {
  it('offers the parent folder in the overview of a nested folder only', () => {
    assert.deepEqual(actionsOf('', null), []);
    assert.deepEqual(actionsOf('lib', null), [
      { label: '↑ Dossier parent', action: { type: 'go', cwd: '' }, primary: false },
    ]);
  });

  it('only unfocuses a file or the current folder', () => {
    assert.deepEqual(actionsOf('', 'f:0'), [UNFOCUS]);
    assert.deepEqual(actionsOf('', 'd:'), [UNFOCUS]);
  });

  it('enters, folds or opens a folder', () => {
    assert.deepEqual(actionsOf('', 'd:lib'), [
      { label: 'Entrer dans ce dossier', action: { type: 'enter', key: 'd:lib' }, primary: true },
      { label: 'Replier', action: { type: 'collapse', path: 'lib' }, primary: false },
      UNFOCUS,
    ]);
    assert.deepEqual(actionsOf('', 'd:lib/deep')[1], {
      label: 'Ouvrir',
      action: { type: 'expand', path: 'lib/deep' },
      primary: false,
    });
  });

  it('enters an outside group as a folder or opens an outside file', () => {
    assert.deepEqual(actionsOf('lib', 'o:ext')[0], {
      label: 'Entrer dans ce dossier',
      action: { type: 'enter', key: 'o:ext' },
      primary: true,
    });
    assert.deepEqual(actionsOf('lib', 'i:main.ts')[0], {
      label: 'Ouvrir ce fichier',
      action: { type: 'enter', key: 'i:main.ts' },
      primary: true,
    });
  });

  it('only unfocuses an external', () => {
    const graph = sampleExternalGraph();
    const { structure } = viewOf(graph, { deps: ['package'] });
    assert.deepEqual(
      infoActions(structure, viewStateOf({ selected: 'x:package:react', ext: ['package'] })),
      [UNFOCUS],
    );
  });
});
