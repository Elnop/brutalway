import type { HotNeighbours, Neighbour } from '#src/features/app/AppTypes.ts';
import { comparePaths } from '#src/features/app/lib/pathComparator.ts';
import type { Graph, GraphEdge } from '#src/shared/graph-format/GraphTypes.ts';

function isShown(graph: Graph, hideTests: boolean, file: number): boolean {
  return !(hideTests && graph.files[file]?.role === 'test');
}

function bothShown(graph: Graph, hideTests: boolean, edge: GraphEdge): boolean {
  return isShown(graph, hideTests, edge.from) && isShown(graph, hideTests, edge.to);
}

function remember(links: Map<number, boolean>, file: number, isType: boolean): void {
  links.set(file, (links.get(file) ?? true) && isType);
}

function sortedNeighbours(graph: Graph, links: Map<number, boolean>): Neighbour[] {
  return [...links]
    .map(([file, typeOnly]) => ({ file, typeOnly, path: graph.files[file]?.path ?? '' }))
    .toSorted((left, right) => comparePaths(left.path, right.path))
    .map(({ file, typeOnly }) => ({ file, typeOnly }));
}

export function hotNeighbours(graph: Graph, file: number, hideTests: boolean): HotNeighbours {
  const importers = new Map<number, boolean>();
  const imports = new Map<number, boolean>();
  for (const edge of graph.edges) {
    if (edge.from === edge.to || !bothShown(graph, hideTests, edge)) {
      continue;
    }
    const isType = edge.kind === 'type';
    if (edge.to === file) {
      remember(importers, edge.from, isType);
    }
    if (edge.from === file) {
      remember(imports, edge.to, isType);
    }
  }
  return {
    importers: sortedNeighbours(graph, importers),
    imports: sortedNeighbours(graph, imports),
  };
}
