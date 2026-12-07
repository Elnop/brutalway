import type { ChangesModel, LegendEntry } from '#src/features/app/AppTypes.ts';

export function changeLegend(model: ChangesModel): LegendEntry[] {
  const { index } = model;
  const added = index.addedFiles.size + index.addedEdges.size > 0;
  const removed = index.removedFiles.size + index.removedEdges.size > 0;
  return [
    ...(added ? [{ label: 'ajouté', swatch: 'bg-swatch-added' }] : []),
    ...(removed
      ? [{ label: 'supprimé (fantôme, en pointillés)', swatch: 'bg-swatch-removed' }]
      : []),
    ...(index.changedFiles.size > 0 ? [{ label: 'modifié', swatch: 'bg-swatch-changed' }] : []),
    ...(index.newCycleEdges.size > 0
      ? [{ label: 'dans un nouveau cycle', swatch: 'bg-swatch-new-cycle' }]
      : []),
  ];
}
