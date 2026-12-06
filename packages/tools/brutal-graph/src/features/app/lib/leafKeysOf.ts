import type { ItemKey, StructNode } from '#src/features/app/AppTypes.ts';

export function leafKeysOf(node: StructNode): ItemKey[] {
  return node.kind === 'dir' && node.open ? node.children.flatMap(leafKeysOf) : [node.key];
}
