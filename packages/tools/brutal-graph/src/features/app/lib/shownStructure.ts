import type { ShownScope, Structure } from '#src/features/app/AppTypes.ts';
import { layerFilter } from '#src/features/app/lib/layerFilter.ts';
import { withoutInactive } from '#src/features/app/lib/withoutInactive.ts';

const NO_KEYS: ReadonlySet<string> = new Set();

export function shownStructure(structure: Structure, scope: ShownScope): Structure {
  const active = scope.hideInactive
    ? withoutInactive(structure, scope.focus, scope.touchedKeys, scope.selected)
    : structure;
  return layerFilter(active, scope.layer, scope.path?.nodes ?? NO_KEYS);
}
