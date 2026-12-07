import type { ActiveLayer, Focus, Structure } from '#src/features/app/AppTypes.ts';
import { filterInactive } from '#src/features/app/lib/filterInactive.ts';
import { layerFilter } from '#src/features/app/lib/layerFilter.ts';

export function shownStructure(
  structure: Structure,
  focus: Focus | null,
  hideInactive: boolean,
  layer: ActiveLayer | null,
): Structure {
  return layerFilter(hideInactive ? filterInactive(structure, focus) : structure, layer);
}
