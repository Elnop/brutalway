import type { Figure } from '#src/features/root/RootTypes.ts';
import type { Graph, GraphExternal } from '#src/shared/graph-format/GraphTypes.ts';
import { shownCounts } from '#src/shared/graph-format/lib/shownCounts.ts';

function isPackage(external: GraphExternal): boolean {
  return external.kind === 'package';
}

function isOrigin(external: GraphExternal): boolean {
  return external.kind === 'http' && external.scope !== 'unknown';
}

function countOf(graph: Graph, matches: (external: GraphExternal) => boolean): number {
  return graph.externals.filter(matches).length;
}

function filesFigure(files: number, hiddenTests: number): Figure {
  const figure = { label: 'fichiers', value: String(files) };
  return hiddenTests === 0
    ? figure
    : { ...figure, note: `+ ${hiddenTests} ${hiddenTests === 1 ? 'test' : 'tests'}` };
}

export function landingFigures(graph: Graph): Figure[] {
  const { files, imports, hiddenTests } = shownCounts(graph, true);
  return [
    filesFigure(files, hiddenTests),
    { label: 'imports', value: String(imports) },
    { label: 'paquets externes', value: String(countOf(graph, isPackage)) },
    { label: 'origines HTTP', value: String(countOf(graph, isOrigin)) },
  ];
}
