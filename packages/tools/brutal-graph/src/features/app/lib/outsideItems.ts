import type { FolderIndex, ItemKey, StructNode } from '#src/features/app/AppTypes.ts';
import { crossingOf } from '#src/features/app/lib/crossingOf.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function outsideItems(
  graph: Graph,
  index: FolderIndex,
  cwd: string,
  leafOf: Map<number, ItemKey>,
): StructNode[] {
  const visible = new Set([...index.dirs.values()].flatMap((entry) => entry.files));
  const items = new Map<ItemKey, StructNode>();
  for (const edge of graph.edges) {
    const crossing =
      visible.has(edge.from) && visible.has(edge.to) ? crossingOf(graph, cwd, edge) : null;
    if (crossing !== null) {
      items.set(crossing.item.key, crossing.item);
      if (!leafOf.has(crossing.file)) {
        leafOf.set(crossing.file, crossing.item.key);
      }
    }
  }
  return [...items.values()].toSorted((left, right) => left.key.localeCompare(right.key));
}
