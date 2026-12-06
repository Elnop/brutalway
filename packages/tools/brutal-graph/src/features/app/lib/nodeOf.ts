import type { ItemKey, StructNode } from '#src/features/app/AppTypes.ts';

export function nodeOf(node: StructNode, key: ItemKey): StructNode | undefined {
  if (node.key === key) {
    return node;
  }
  if (node.kind !== 'dir' || !node.open) {
    return undefined;
  }
  return node.children.map((child) => nodeOf(child, key)).find((found) => found !== undefined);
}
