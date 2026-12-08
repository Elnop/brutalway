import type { Figure } from '#src/features/root/RootTypes.ts';
import { figureOf } from '#src/features/root/lib/figureOf.ts';
import type { Graph, GraphExternal } from '#src/shared/graph-format/GraphTypes.ts';

function isPackage(external: GraphExternal): boolean {
  return external.kind === 'package';
}

function isOrigin(external: GraphExternal): boolean {
  return external.kind === 'http' && external.scope !== 'unknown';
}

export function externalFigures(graph: Graph): Figure[] {
  const packages = graph.externals.filter(isPackage).length;
  const origins = graph.externals.filter(isOrigin).length;
  return [
    ...(packages === 0 ? [] : [figureOf(packages, 'paquet', 'paquets')]),
    ...(origins === 0 ? [] : [figureOf(origins, 'origine HTTP', 'origines HTTP')]),
  ];
}
