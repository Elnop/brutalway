import type { Focus, ItemKey, StructNode, Structure } from '#src/features/app/AppTypes.ts';
import { filterInactive } from '#src/features/app/lib/filterInactive.ts';
import { pruneStructure } from '#src/features/app/lib/pruneStructure.ts';

type Leaf = Exclude<StructNode, { kind: 'dir'; open: true }>;

type Kept = { touchedKeys: ReadonlySet<ItemKey>; selected: ItemKey | null };

function keepsTouched({ touchedKeys, selected }: Kept): (node: Leaf) => boolean {
  return (node) =>
    node.key === selected ||
    (node.kind === 'ext' || node.kind === 'dep'
      ? node.files.some((file) => touchedKeys.has(`f:${file}`))
      : touchedKeys.has(node.key));
}

export function withoutInactive(
  structure: Structure,
  focus: Focus | null,
  touchedKeys: ReadonlySet<ItemKey> | null,
  selected: ItemKey | null,
): Structure {
  if (touchedKeys === null) {
    return filterInactive(structure, focus);
  }
  return pruneStructure(structure, keepsTouched({ touchedKeys, selected }));
}
