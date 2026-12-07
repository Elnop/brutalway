import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { HeaderFigure } from '#src/features/app/AppTypes.ts';
import { changeHeader } from '#src/features/app/lib/changeHeader.ts';
import { changesModelOf } from '#test/support/lib/changesModelOf.ts';
import { layerContextOf } from '#test/support/lib/layerContextOf.ts';

const MODEL = changesModelOf();

function figures(selected: string | null = null): HeaderFigure[] {
  return changeHeader(MODEL, layerContextOf(MODEL.graph, { selected }));
}

function figureOf(label: string, selected: string | null = null): HeaderFigure | undefined {
  return figures(selected).find((figure) => figure.label === label);
}

describe('changeHeader', () => {
  it('counts the added and removed imports, the new cycles and the changed files', () => {
    assert.deepEqual(
      figures().map((figure) => [figure.label, figure.value]),
      [
        ['Imports ajoutés', '2'],
        ['Imports supprimés', '2'],
        ['Nouveaux cycles', '1'],
        ['Fichiers modifiés', '4'],
      ],
    );
  });

  it('selects the first item by path of each figure', () => {
    assert.deepEqual(figureOf('Imports ajoutés')?.action, { type: 'revealFile', file: 1 });
    assert.deepEqual(figureOf('Imports supprimés')?.action, { type: 'revealFile', file: 3 });
    assert.deepEqual(figureOf('Nouveaux cycles')?.action, { type: 'revealFile', file: 0 });
    assert.deepEqual(figureOf('Fichiers modifiés')?.action, { type: 'revealFile', file: 0 });
  });

  it('moves to the next item from the selected file, and wraps around', () => {
    assert.deepEqual(figureOf('Imports ajoutés', 'f:1')?.action, { type: 'revealFile', file: 2 });
    assert.deepEqual(figureOf('Imports ajoutés', 'f:2')?.action, { type: 'revealFile', file: 1 });
    assert.deepEqual(figureOf('Fichiers modifiés', 'f:1')?.action, { type: 'revealFile', file: 4 });
  });

  it('starts from the first item when the selection is not one of them', () => {
    assert.deepEqual(figureOf('Imports ajoutés', 'f:4')?.action, { type: 'revealFile', file: 1 });
    assert.deepEqual(figureOf('Imports ajoutés', 'd:src')?.action, { type: 'revealFile', file: 1 });
  });

  it('counts the new external dependencies and reveals a file that uses one', () => {
    const external = {
      ...MODEL,
      comparison: {
        ...MODEL.comparison,
        diff: {
          ...MODEL.comparison.diff,
          externals: {
            added: [{ id: 'package:react', kind: 'package', name: 'react' }],
            removed: [],
          },
        },
      },
      index: { ...MODEL.index, externalFiles: [2] },
    };
    const found = changeHeader(external, layerContextOf(external.graph)).find(
      (figure) => figure.label === 'Nouvelles dépendances externes',
    );
    assert.equal(found?.value, '1');
    assert.deepEqual(found?.action, { type: 'revealFile', file: 2 });
  });

  it('shows no figure when nothing changed', () => {
    const calm = changesModelOf({ paths: ['a.ts'], edges: [] }, { paths: ['a.ts'], edges: [] }, []);
    assert.deepEqual(changeHeader(calm, layerContextOf(calm.graph)), []);
  });
});
