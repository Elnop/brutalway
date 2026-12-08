import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type ShownCounts = { files: number; imports: number; hiddenTests: number };

export function shownCounts(graph: Graph, hideTests: boolean): ShownCounts {
  const shown = graph.files.map((file) => !(hideTests && file.role === 'test'));
  const files = shown.filter(Boolean).length;
  const imports = graph.edges.filter((edge) => shown[edge.from] && shown[edge.to]).length;
  return { files, imports, hiddenTests: graph.files.length - files };
}
