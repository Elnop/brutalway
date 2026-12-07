import type { ActiveLayer, ItemKey, Structure } from '#src/features/app/AppTypes.ts';
import { pruneStructure } from '#src/features/app/lib/pruneStructure.ts';

export function layerFilter(
  structure: Structure,
  active: ActiveLayer | null,
  pathKeys: ReadonlySet<ItemKey>,
): Structure {
  const keeps = active?.layer.filter?.(active.context) ?? null;
  if (keeps === null) {
    return structure;
  }
  const keptKeys = new Set<ItemKey>(
    [...structure.leafOf].filter(([file]) => keeps(file)).map(([, key]) => key),
  );
  return pruneStructure(
    structure,
    (node) =>
      keptKeys.has(node.key) ||
      pathKeys.has(node.key) ||
      ((node.kind === 'ext' || node.kind === 'dep') && node.files.some(keeps)),
  );
}
