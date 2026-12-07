import type { LayerDeclaration } from '#src/features/app/AppTypes.ts';
import { cycleControls } from '#src/features/app/lib/cycleControls.ts';
import { cycleDetails } from '#src/features/app/lib/cycleDetails.ts';
import { cycleEdgeDecoration } from '#src/features/app/lib/cycleEdgeDecoration.ts';
import { cycleFilter } from '#src/features/app/lib/cycleFilter.ts';
import { cycleFolderBadge } from '#src/features/app/lib/cycleFolderBadge.ts';
import { cycleGroups } from '#src/features/app/lib/cycleGroups.ts';
import { cycleHeader } from '#src/features/app/lib/cycleHeader.ts';
import { cycleOptions } from '#src/features/app/lib/cycleOptions.ts';

const LEGEND_LABEL = 'dépendance circulaire (cycle, en pointillés)';

export const cyclesLayer: LayerDeclaration = {
  id: 'cycles',
  name: 'Cycles',
  description: 'Met en évidence les imports circulaires',
  views: ['simple', 'changes'],
  edgeDecoration: cycleEdgeDecoration,
  folderBadge: cycleFolderBadge,
  legend: (context) =>
    cycleGroups(context.graph).groups.length === 0
      ? []
      : [{ label: LEGEND_LABEL, swatch: 'bg-swatch-cycle' }],
  details: cycleDetails,
  header: cycleHeader,
  filter: cycleFilter,
  controls: cycleControls,
  options: cycleOptions,
};
