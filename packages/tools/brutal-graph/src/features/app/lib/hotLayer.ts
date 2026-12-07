import type { LayerDeclaration } from '#src/features/app/AppTypes.ts';
import { hotControls } from '#src/features/app/lib/hotControls.ts';
import { hotDetails } from '#src/features/app/lib/hotDetails.ts';
import { hotEdgeDecoration } from '#src/features/app/lib/hotEdgeDecoration.ts';
import { hotFolderBadge } from '#src/features/app/lib/hotFolderBadge.ts';
import { hotLegend } from '#src/features/app/lib/hotLegend.ts';
import { hotNodeDecoration } from '#src/features/app/lib/hotNodeDecoration.ts';
import { hotOptions } from '#src/features/app/lib/hotOptions.ts';

export const hotLayer: LayerDeclaration = {
  id: 'hot',
  name: 'Points chauds',
  description: 'Colore les fichiers et les dossiers les plus importés ou qui importent le plus',
  views: ['simple', 'changes'],
  nodeDecoration: hotNodeDecoration,
  edgeDecoration: hotEdgeDecoration,
  folderBadge: hotFolderBadge,
  legend: (context) => hotLegend(context),
  details: hotDetails,
  controls: hotControls,
  options: hotOptions,
};
