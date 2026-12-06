import type { ItemKey, OpenDir, StructNode } from '#src/features/app/AppTypes.ts';
import { longestRanks } from '#src/features/app/lib/longestRanks.ts';

const KIND_ORDER = { box: 0, dir: 1, leaf: 2 };

function kindOrder(node: StructNode): number {
  if (node.kind !== 'dir') {
    return KIND_ORDER.leaf;
  }
  return node.open ? KIND_ORDER.box : KIND_ORDER.dir;
}

export function rankedChildren(
  node: OpenDir,
  preds: ReadonlyMap<ItemKey, ItemKey[]>,
): StructNode[][] {
  const keys = new Set(node.children.map((child) => child.key));
  const ranks = longestRanks(
    new Map(
      node.children.map((child) => [
        child.key,
        (preds.get(child.key) ?? []).filter((pred) => keys.has(pred)),
      ]),
    ),
  );
  const ranked: StructNode[][] = [];
  for (const child of node.children.toSorted((left, right) => kindOrder(left) - kindOrder(right))) {
    const rank = ranks.get(child.key) ?? 0;
    ranked[rank] ??= [];
    ranked[rank].push(child);
  }
  return ranked.filter((nodes) => nodes.length > 0);
}
