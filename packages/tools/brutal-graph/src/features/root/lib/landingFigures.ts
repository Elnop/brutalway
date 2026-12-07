import type { Figure } from '#src/features/root/RootTypes.ts';
import type { Graph, GraphExternal } from '#src/shared/graph-format/GraphTypes.ts';

function isPackage(external: GraphExternal): boolean {
  return external.kind === 'package';
}

function isOrigin(external: GraphExternal): boolean {
  return external.kind === 'http' && external.scope !== 'unknown';
}

function countOf(graph: Graph, matches: (external: GraphExternal) => boolean): number {
  return graph.externals.filter(matches).length;
}

export function landingFigures(graph: Graph): Figure[] {
  return [
    { label: 'fichiers', value: String(graph.files.length) },
    { label: 'imports', value: String(graph.edges.length) },
    { label: 'paquets externes', value: String(countOf(graph, isPackage)) },
    { label: 'origines HTTP', value: String(countOf(graph, isOrigin)) },
  ];
}
