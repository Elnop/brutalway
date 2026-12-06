import type {
  Crossing,
  GraphEnds,
  ItemKey,
  Structure,
  VisibleEdge,
} from '#src/features/app/AppTypes.ts';
import { crossingOf } from '#src/features/app/lib/crossingOf.ts';
import type { Graph, GraphEdge } from '#src/shared/graph-format/GraphTypes.ts';

function endKeyOf(ends: GraphEnds, crossing: Crossing | null, file: number): ItemKey | undefined {
  if (crossing?.file !== file) {
    return ends.structure.leafOf.get(file);
  }
  return ends.extFiles.get(crossing.group.key)?.has(file) === true ? crossing.group.key : undefined;
}

function endsOf(ends: GraphEnds, edge: GraphEdge): [ItemKey, ItemKey] | null {
  const crossing = crossingOf(ends.graph, ends.structure.cwd, edge);
  const a = endKeyOf(ends, crossing, edge.from);
  const b = endKeyOf(ends, crossing, edge.to);
  return a === undefined || b === undefined || a === b ? null : [a, b];
}

function addEdge(aggregated: Map<string, VisibleEdge>, [a, b]: [ItemKey, ItemKey]): void {
  const visible = aggregated.get(`${a}|${b}`) ?? { a, b, n: 0 };
  visible.n += 1;
  aggregated.set(`${a}|${b}`, visible);
}

export function visibleEdges(graph: Graph, structure: Structure): VisibleEdge[] {
  const extFiles = new Map(structure.ext.map((item) => [item.key, new Set(item.files)]));
  const aggregated = new Map<string, VisibleEdge>();
  for (const edge of graph.edges) {
    const ends = endsOf({ graph, structure, extFiles }, edge);
    if (ends !== null) {
      addEdge(aggregated, ends);
    }
  }
  return [...aggregated.values()];
}
