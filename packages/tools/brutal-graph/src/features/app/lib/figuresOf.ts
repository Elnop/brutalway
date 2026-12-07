import type { ChangeFigure, ChangesModel } from '#src/features/app/AppTypes.ts';
import { sortedUnique, sourcesOf } from '#src/features/app/lib/figureFiles.ts';

function importFigures(model: ChangesModel): ChangeFigure[] {
  const { addedEdges, removedEdges } = model.index;
  return [
    {
      label: 'Imports ajoutés',
      hint: 'Sélectionner le fichier suivant qui a gagné un import',
      value: addedEdges.size,
      files: sourcesOf(model, addedEdges),
    },
    {
      label: 'Imports supprimés',
      hint: 'Sélectionner le fichier suivant qui a perdu un import',
      value: removedEdges.size,
      files: sourcesOf(model, removedEdges),
    },
  ];
}

function cycleFigure(model: ChangesModel): ChangeFigure {
  const { newCycles } = model.index;
  return {
    label: 'Nouveaux cycles',
    hint: 'Sélectionner le nouveau cycle suivant',
    value: newCycles.length,
    files: newCycles.flatMap((group) => group[0] ?? []),
  };
}

function externalFigure(model: ChangesModel): ChangeFigure {
  return {
    label: 'Nouvelles dépendances externes',
    hint: 'Sélectionner le fichier suivant qui utilise une nouvelle dépendance externe',
    value: model.comparison.diff.externals.added.length,
    files: model.index.externalFiles,
  };
}

function fileFigure(model: ChangesModel): ChangeFigure {
  const { addedFiles, removedFiles, changedFiles } = model.index;
  const all = [...addedFiles, ...removedFiles, ...changedFiles];
  return {
    label: 'Fichiers modifiés',
    hint: 'Sélectionner le fichier modifié suivant',
    value: new Set(all).size,
    files: sortedUnique(model, all),
  };
}

export function figuresOf(model: ChangesModel): ChangeFigure[] {
  return [...importFigures(model), cycleFigure(model), externalFigure(model), fileFigure(model)];
}
