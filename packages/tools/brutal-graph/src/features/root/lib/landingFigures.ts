import type { Figure } from '#src/features/root/RootTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function landingFigures(graph: Graph): Figure[] {
  return [
    { label: 'files', value: String(graph.files.length) },
    { label: 'imports', value: String(graph.edges.length) },
    { label: 'external packages', value: String(graph.externals.length) },
  ];
}
