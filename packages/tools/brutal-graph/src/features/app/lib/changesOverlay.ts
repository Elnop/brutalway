import type { ChangesModel, ChangesOverlay } from '#src/features/app/AppTypes.ts';
import { touchedKeysOf } from '#src/features/app/lib/touchedKeysOf.ts';
import { changeEdgeDecoration } from '#src/features/app/lib/changeEdgeDecoration.ts';
import { changeFolderBadge } from '#src/features/app/lib/changeFolderBadge.ts';
import { changeHeader } from '#src/features/app/lib/changeHeader.ts';
import { changeLegend } from '#src/features/app/lib/changeLegend.ts';
import { changeNodeDecoration } from '#src/features/app/lib/changeNodeDecoration.ts';

function overlayLayer(model: ChangesModel): ChangesOverlay['layer'] {
  return {
    id: 'changes',
    name: 'Changements',
    description: 'Met en évidence ce qui a changé entre deux états du code',
    views: ['changes'],
    nodeDecoration: (_context, key) => changeNodeDecoration(model, key),
    edgeDecoration: (_context, edge) => changeEdgeDecoration(model, edge),
    folderBadge: (_context, key) => changeFolderBadge(model, key),
    legend: () => changeLegend(model),
    header: (context) => changeHeader(model, context),
  };
}

export function changesOverlay(model: ChangesModel): ChangesOverlay {
  return { layer: overlayLayer(model), ghosts: model.ghosts, touchedKeys: touchedKeysOf(model) };
}
