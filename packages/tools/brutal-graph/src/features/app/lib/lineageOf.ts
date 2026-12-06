import type { ItemKey, Lineage, StructNode } from '#src/features/app/AppTypes.ts';

function visit(lineage: Lineage, node: StructNode, parent: ItemKey | null, depth: number): void {
  lineage.set(node.key, { parent, depth });
  if (node.kind === 'dir' && node.open) {
    for (const child of node.children) {
      visit(lineage, child, node.key, depth + 1);
    }
  }
}

export function lineageOf(root: StructNode): Lineage {
  const lineage: Lineage = new Map();
  visit(lineage, root, null, 0);
  return lineage;
}
