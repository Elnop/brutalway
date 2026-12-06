import type { ItemKey, Lineage, VisibleEdge } from '#src/features/app/AppTypes.ts';

function climb(lineage: Lineage, key: ItemKey, depth: number): ItemKey {
  let current = key;
  while ((lineage.get(current)?.depth ?? 0) > depth) {
    current = lineage.get(current)?.parent ?? current;
  }
  return current;
}

function siblingPair(lineage: Lineage, edge: VisibleEdge): [ItemKey, ItemKey] | null {
  const from = lineage.get(edge.a);
  const to = lineage.get(edge.b);
  if (from === undefined || to === undefined) {
    return null;
  }
  const depth = Math.min(from.depth, to.depth);
  let a = climb(lineage, edge.a, depth);
  let b = climb(lineage, edge.b, depth);
  while (lineage.get(a)?.parent !== lineage.get(b)?.parent) {
    a = lineage.get(a)?.parent ?? a;
    b = lineage.get(b)?.parent ?? b;
  }
  return a === b ? null : [a, b];
}

export function liftEdges(lineage: Lineage, edges: VisibleEdge[]): Map<ItemKey, ItemKey[]> {
  const preds = new Map<ItemKey, ItemKey[]>();
  for (const edge of edges) {
    const pair = siblingPair(lineage, edge);
    if (pair !== null) {
      const [a, b] = pair;
      preds.set(b, [...(preds.get(b) ?? []), a]);
    }
  }
  return preds;
}
