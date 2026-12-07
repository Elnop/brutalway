import type { DiffContents, DiffSide } from '#src/shared/graph-format/GraphTypes.ts';
import { compareKeyed } from '#src/shared/graph-format/lib/compareKeyed.ts';
import { cyclesByKey } from '#src/shared/graph-format/lib/cyclesByKey.ts';
import { edgesByKey } from '#src/shared/graph-format/lib/edgesByKey.ts';
import { externalEdgesByKey } from '#src/shared/graph-format/lib/externalEdgesByKey.ts';

function byId<Item extends { id: string }>(items: Item[]): Map<string, Item> {
  return new Map(items.map((item) => [item.id, item] as const));
}

export function diffContents(base: DiffSide, head: DiffSide): DiffContents {
  const cycles = compareKeyed(
    cyclesByKey(base.graph, base.pathOf),
    cyclesByKey(head.graph, head.pathOf),
  );
  const externals = compareKeyed(byId(base.graph.externals), byId(head.graph.externals));
  return {
    edges: compareKeyed(edgesByKey(base.graph, base.pathOf), edgesByKey(head.graph, head.pathOf)),
    cycles: { appeared: cycles.added, disappeared: cycles.removed },
    externals: { added: externals.added, removed: externals.removed },
    externalEdges: compareKeyed(
      externalEdgesByKey(base.graph, base.pathOf),
      externalEdgesByKey(head.graph, head.pathOf),
    ),
  };
}
