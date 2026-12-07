import type { Focus, Structure } from '#src/features/app/AppTypes.ts';
import { pruneStructure } from '#src/features/app/lib/pruneStructure.ts';

export function filterInactive(structure: Structure, focus: Focus | null): Structure {
  if (focus === null) {
    return structure;
  }
  return pruneStructure(structure, (node) => focus.lit.has(node.key));
}
