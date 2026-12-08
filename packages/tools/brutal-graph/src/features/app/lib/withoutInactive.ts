import type { Focus, ItemKey, StructNode, Structure } from '#src/features/app/AppTypes.ts';
import { filterInactive } from '#src/features/app/lib/filterInactive.ts';
import { pruneStructure } from '#src/features/app/lib/pruneStructure.ts';

type Leaf = Exclude<StructNode, { kind: 'dir'; open: true }>;

function keepsTouched(touchedKeys: ReadonlySet<ItemKey>): (node: Leaf) => boolean {
  return (node) =>
    node.kind === 'ext' || node.kind === 'dep'
      ? node.files.some((file) => touchedKeys.has(`f:${file}`))
      : touchedKeys.has(node.key);
}

export function withoutInactive(
  structure: Structure,
  focus: Focus | null,
  touchedKeys: ReadonlySet<ItemKey> | null,
): Structure {
  if (touchedKeys === null) {
    return filterInactive(structure, focus);
  }
  return pruneStructure(structure, keepsTouched(touchedKeys));
}
