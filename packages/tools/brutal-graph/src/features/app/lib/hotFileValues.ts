import type { HotMeasure } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function isShown(graph: Graph, hideTests: boolean, file: number): boolean {
  return !(hideTests && graph.files[file]?.role === 'test');
}

function neighbours(
  graph: Graph,
  hideTests: boolean,
): { into: Set<number>[]; from: Set<number>[] } {
  const into = graph.files.map(() => new Set<number>());
  const from = graph.files.map(() => new Set<number>());
  for (const edge of graph.edges) {
    if (isShown(graph, hideTests, edge.from) && isShown(graph, hideTests, edge.to)) {
      from[edge.from]?.add(edge.to);
      into[edge.to]?.add(edge.from);
    }
  }
  return { into, from };
}

export function hotFileValues(graph: Graph, hideTests: boolean, measure: HotMeasure): number[] {
  const { into, from } = neighbours(graph, hideTests);
  return graph.files.map((_, file) => {
    const fanIn = into[file]?.size ?? 0;
    const fanOut = from[file]?.size ?? 0;
    if (measure === 'in') {
      return fanIn;
    }
    return measure === 'out' ? fanOut : fanIn + fanOut;
  });
}
