import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { infoModel } from '#src/features/app/lib/infoModel.ts';
import { sampleExternalGraph } from '#test/support/lib/externalGraph.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';
import { viewOf } from '#test/support/lib/viewOf.ts';
import { viewStateOf } from '#test/support/lib/viewStateOf.ts';

const GRAPH = syntheticGraph(
  ['main.ts', 'lib/a.ts', 'lib/b.ts', 'lib/a.test.ts', 'ext/z.ts'],
  [
    ['main.ts', 'lib/a.ts'],
    ['lib/a.ts', 'lib/b.ts'],
    ['lib/b.ts', 'ext/z.ts'],
    ['lib/a.test.ts', 'lib/a.ts'],
  ],
);

function infoOf(cwd: string, selected?: string): ReturnType<typeof infoModel> {
  const view = viewOf(GRAPH, { cwd, ...(selected === undefined ? {} : { selected }) });
  return infoModel(
    GRAPH,
    view.structure,
    view.focus,
    viewStateOf({ cwd, selected: selected ?? null }),
  );
}

describe('infoModel', () => {
  it('infoModel describes cwd when nothing is selected', () => {
    assert.deepEqual(infoOf(''), {
      title: 'synthetic',
      subtitle: 'Dossier courant',
      facts: [
        ['fichiers', '4'],
        ['sous-dossiers', '2'],
        ['fichiers directs', '1'],
        ['imports vers l’extérieur', '0'],
        ['imports depuis l’extérieur', '0'],
      ],
      lists: [
        {
          label: 'Sous-dossiers',
          items: [
            { label: 'lib/', key: 'd:lib', file: null },
            { label: 'ext/', key: 'd:ext', file: null },
          ],
        },
        { label: 'Dépendances extérieures', items: [] },
        { label: 'Utilisé depuis l’extérieur par', items: [] },
      ],
      file: null,
    });
  });

  it('lists the unresolved imports of the files inside the current folder only', () => {
    const graph = syntheticGraph(
      ['main.ts', 'lib/a.ts', 'lib/b.ts'],
      [['main.ts', 'lib/a.ts']],
      [
        ['main.ts', './outside'],
        ['lib/a.ts', './gone'],
        ['lib/b.ts', '@/missing.css'],
      ],
    );
    const view = viewOf(graph, { cwd: 'lib' });
    const info = infoModel(graph, view.structure, view.focus, viewStateOf({ cwd: 'lib' }));
    assert.deepEqual(info.lists.at(-1), {
      label: 'Imports non résolus (2)',
      items: [
        { label: './gone · lib/a.ts', key: null, file: 1 },
        { label: '@/missing.css · lib/b.ts', key: null, file: 2 },
      ],
    });
    const root = viewOf(graph);
    const rootInfo = infoModel(graph, root.structure, root.focus, viewStateOf());
    assert.equal(rootInfo.lists.at(-1)?.label, 'Imports non résolus (3)');
  });

  it('shows no unresolved list when the folder has none', () => {
    assert.equal(
      infoOf('').lists.some((list) => list.label.startsWith('Imports non résolus')),
      false,
    );
  });

  it('lists the outside groups of a nested cwd', () => {
    const info = infoOf('lib');
    assert.equal(info.title, 'lib');
    assert.deepEqual(info.facts, [
      ['fichiers', '2'],
      ['sous-dossiers', '0'],
      ['fichiers directs', '2'],
      ['imports vers l’extérieur', '1'],
      ['imports depuis l’extérieur', '1'],
    ]);
    assert.deepEqual(info.lists.slice(1), [
      { label: 'Dépendances extérieures', items: [{ label: 'ext/', key: 'o:ext', file: null }] },
      {
        label: 'Utilisé depuis l’extérieur par',
        items: [{ label: 'main.ts', key: 'i:main.ts', file: null }],
      },
    ]);
  });

  it('infoModel lists imports and importers of a file', () => {
    assert.deepEqual(infoOf('', 'f:1'), {
      title: 'lib/a.ts',
      subtitle: 'Fichier · logique',
      facts: [
        ['octets', '1'],
        ['importe', '1'],
        ['importé par', '1'],
        ['niveaux en avant ↓ (2 éléments)', '2'],
        ['niveaux en arrière ↑ (1 élément)', '1'],
      ],
      lists: [
        { label: 'Importe ↓', items: [{ label: 'lib/b.ts', key: null, file: 2 }] },
        { label: 'Importé par ↑', items: [{ label: 'main.ts', key: null, file: 0 }] },
      ],
      file: 1,
    });
  });

  it('describes a selected folder through its neighbours at this level', () => {
    assert.deepEqual(infoOf('', 'd:lib'), {
      title: 'lib',
      subtitle: 'Dossier ouvert',
      facts: [
        ['fichiers', '2'],
        ['éléments utilisés', '1'],
        ['éléments clients', '1'],
        ['niveaux en avant ↓ (1 élément)', '1'],
        ['niveaux en arrière ↑ (1 élément)', '1'],
      ],
      lists: [
        { label: 'Utilise (à ce niveau)', items: [{ label: 'z.ts', key: 'f:4', file: null }] },
        {
          label: 'Utilisé par (à ce niveau)',
          items: [{ label: 'main.ts', key: 'f:0', file: null }],
        },
        {
          label: 'Fichiers',
          items: [
            { label: 'a.ts', key: null, file: 1 },
            { label: 'b.ts', key: null, file: 2 },
          ],
        },
      ],
      file: null,
    });
  });

  it('describes a selected outside group', () => {
    assert.deepEqual(infoOf('lib', 'o:ext'), {
      title: 'ext',
      subtitle: 'Hors du dossier courant',
      facts: [
        ['fichiers concernés', '1'],
        ['éléments utilisés', '0'],
        ['éléments clients', '1'],
        ['niveaux en avant ↓ (0 élément)', '0'],
        ['niveaux en arrière ↑ (3 éléments)', '3'],
      ],
      lists: [
        { label: 'Utilise (à ce niveau)', items: [] },
        { label: 'Utilisé par (à ce niveau)', items: [{ label: 'b.ts', key: 'f:2', file: null }] },
        { label: 'Fichiers concernés', items: [{ label: 'ext/z.ts', key: null, file: 4 }] },
      ],
      file: null,
    });
  });
});

describe('infoModel on an external dependency', () => {
  const graph = sampleExternalGraph();
  const ext = ['package', 'builtin', 'http'];

  function externalInfo(key: string) {
    const view = viewOf(graph, { deps: ext, selected: key });
    return infoModel(graph, view.structure, view.focus, viewStateOf({ selected: key, ext }));
  }

  it('lists the files that use it, each one revealable', () => {
    const info = externalInfo('x:package:react');
    assert.equal(info.title, 'react');
    assert.equal(info.subtitle, 'Paquet');
    assert.deepEqual(info.facts.slice(0, 2), [
      ['fichiers', '3'],
      ['utilisations', '3'],
    ]);
    assert.deepEqual(info.lists.at(-1), {
      label: 'Fichiers qui l’utilisent',
      items: [
        { label: 'lib/a.ts', key: null, file: 1 },
        { label: 'lib/b.ts', key: null, file: 2 },
        { label: 'main.ts', key: null, file: 0 },
      ],
    });
    assert.equal(info.file, null);
  });

  it('says plainly that a target is unknown', () => {
    const info = externalInfo('x:http:?');
    assert.equal(info.title, 'cible inconnue');
    assert.equal(info.subtitle, 'Appel réseau sans cible');
  });

  it('names the origin kind of an HTTP node', () => {
    assert.equal(externalInfo('x:http:api.github.com').subtitle, 'Origine HTTP');
    assert.equal(externalInfo('x:http:/api').subtitle, 'Même origine');
    assert.equal(externalInfo('x:builtin:node:fs').subtitle, 'Module Node');
  });

  it('lists the externals a collapsed folder uses among what it uses', () => {
    const view = viewOf(graph, {
      deps: ext,
      selected: 'd:lib',
      overrides: { expanded: new Set(), collapsed: new Set(['lib']) },
    });
    const info = infoModel(
      graph,
      view.structure,
      view.focus,
      viewStateOf({ selected: 'd:lib', ext, collapsed: new Set(['lib']) }),
    );
    assert.deepEqual(
      info.lists[0]?.items.map((item) => item.label),
      ['react', 'node:fs', 'cible inconnue', 'api.github.com'],
    );
  });
});
