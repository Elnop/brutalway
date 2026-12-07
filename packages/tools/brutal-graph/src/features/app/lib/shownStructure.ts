import type { ShownScope, Structure } from '#src/features/app/AppTypes.ts';
import { filterInactive } from '#src/features/app/lib/filterInactive.ts';
import { layerFilter } from '#src/features/app/lib/layerFilter.ts';

const NO_KEYS: ReadonlySet<string> = new Set();

export function shownStructure(structure: Structure, scope: ShownScope): Structure {
  const active = scope.hideInactive ? filterInactive(structure, scope.focus) : structure;
  return layerFilter(active, scope.layer, scope.path?.nodes ?? NO_KEYS);
}
