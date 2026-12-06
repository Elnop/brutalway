import type { ExtNode, FolderIndex, ItemKey } from '#src/features/app/AppTypes.ts';
import { crossingOf } from '#src/features/app/lib/crossingOf.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function outsideItems(graph: Graph, index: FolderIndex, cwd: string): ExtNode[] {
  const visible = new Set([...index.dirs.values()].flatMap((entry) => entry.files));
  const items = new Map<ItemKey, ExtNode>();
  for (const edge of graph.edges) {
    const crossing =
      visible.has(edge.from) && visible.has(edge.to) ? crossingOf(graph, cwd, edge) : null;
    if (crossing !== null) {
      const item = items.get(crossing.group.key) ?? { ...crossing.group, files: [] };
      items.set(item.key, item);
      if (!item.files.includes(crossing.file)) {
        item.files.push(crossing.file);
      }
    }
  }
  return [...items.values()]
    .map((item) => ({ ...item, files: item.files.toSorted((left, right) => left - right) }))
    .toSorted((left, right) => left.key.localeCompare(right.key));
}
