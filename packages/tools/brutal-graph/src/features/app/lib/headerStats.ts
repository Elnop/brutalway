import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function headerStats(graph: Graph, hideTests: boolean): string {
  const shown = graph.files.map((file) => !(hideTests && file.role === 'test'));
  const files = shown.filter(Boolean).length;
  const imports = graph.edges.filter((edge) => shown[edge.from] && shown[edge.to]).length;
  return `${files} fichiers · ${imports} imports`;
}
