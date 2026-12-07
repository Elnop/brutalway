import type { ItemKey, StructNode, Structure } from '#src/features/app/AppTypes.ts';
import { nodeOf } from '#src/features/app/lib/nodeOf.ts';

export function itemOf(structure: Structure, key: ItemKey): StructNode | undefined {
  return (
    nodeOf(structure.root, key) ??
    structure.ext.find((item) => item.key === key) ??
    structure.deps.find((item) => item.key === key)
  );
}
