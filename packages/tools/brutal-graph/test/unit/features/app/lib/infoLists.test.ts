import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { infoLists } from '#src/features/app/lib/infoLists.ts';
import { syntheticGraph } from '#test/support/lib/syntheticGraph.ts';

const GRAPH = syntheticGraph(['main.ts', 'lib/a.ts'], [['main.ts', 'lib/a.ts']]);

describe('infoLists', () => {
  it('gives each list its empty text and each item its swatch and action', () => {
    assert.deepEqual(
      infoLists(GRAPH, [
        { label: 'Importe ↓', items: [{ label: 'lib/a.ts', key: null, file: 1 }] },
        { label: 'Importé par ↑', items: [] },
        {
          label: 'Utilise (à ce niveau)',
          items: [
            { label: 'main.ts', key: 'f:0', file: null },
            { label: 'lib/', key: 'd:lib', file: null },
            { label: 'ext/', key: 'o:ext', file: null },
          ],
        },
      ]),
      [
        {
          label: 'Importe ↓',
          empty: 'N’importe aucun fichier du projet.',
          items: [
            {
              id: 'file:1',
              label: 'lib/a.ts',
              swatch: 'bg-role-module',
              action: { type: 'revealFile', file: 1 },
            },
          ],
        },
        { label: 'Importé par ↑', empty: 'Aucun fichier ne l’importe.', items: [] },
        {
          label: 'Utilise (à ce niveau)',
          empty: 'Rien à ce niveau.',
          items: [
            {
              id: 'f:0',
              label: 'main.ts',
              swatch: 'bg-role-module',
              action: { type: 'select', key: 'f:0' },
            },
            {
              id: 'd:lib',
              label: 'lib/',
              swatch: 'bg-swatch-folded',
              action: { type: 'select', key: 'd:lib' },
            },
            {
              id: 'o:ext',
              label: 'ext/',
              swatch: 'bg-swatch-ext',
              action: { type: 'select', key: 'o:ext' },
            },
          ],
        },
      ],
    );
  });

  it('has the mockup empty texts for the overview lists', () => {
    const empties = infoLists(
      GRAPH,
      ['Sous-dossiers', 'Dépendances extérieures', 'Utilisé depuis l’extérieur par'].map(
        (label) => ({ label, items: [] }),
      ),
    ).map((list) => list.empty);
    assert.deepEqual(empties, ['Aucun sous-dossier.', 'Aucune.', 'Personne.']);
  });
});
