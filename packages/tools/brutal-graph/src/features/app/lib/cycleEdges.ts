import type { RingEdge } from '#src/features/app/AppTypes.ts';
import type { Graph, ImportKind } from '#src/shared/graph-format/GraphTypes.ts';

function styleOf(kinds: ImportKind[]): Pick<RingEdge, 'style' | 'label'> {
  if (kinds.every((kind) => kind === 'type')) {
    return { style: 'dashed', label: 'type' };
  }
  if (kinds.every((kind) => kind === 'dynamic')) {
    return { style: 'dotted', label: null };
  }
  return { style: 'solid', label: null };
}

function kindsByPair(graph: Graph, files: number[]): Map<string, ImportKind[]> {
  const inside = new Set(files);
  const pairs = new Map<string, ImportKind[]>();
  for (const edge of graph.edges) {
    if (inside.has(edge.from) && inside.has(edge.to)) {
      const key = `${edge.from}>${edge.to}`;
      const kinds = pairs.get(key) ?? [];
      kinds.push(edge.kind);
      pairs.set(key, kinds);
    }
  }
  return pairs;
}

export function cycleEdges(graph: Graph, files: number[]): RingEdge[] {
  return [...kindsByPair(graph, files)].map(([key, kinds]) => {
    const [from = 0, to = 0] = key.split('>').map(Number);
    return { from, to, ...styleOf(kinds) };
  });
}
