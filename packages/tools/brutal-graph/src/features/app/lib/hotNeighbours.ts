import type { HotNeighbours, Neighbour } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function isShown(graph: Graph, hideTests: boolean, file: number): boolean {
  return !(hideTests && graph.files[file]?.role === 'test');
}

function remember(links: Map<number, boolean>, file: number, isType: boolean): void {
  links.set(file, (links.get(file) ?? true) && isType);
}

function pathOf(graph: Graph, file: number): string {
  return graph.files[file]?.path ?? '';
}

function sortedNeighbours(graph: Graph, links: Map<number, boolean>): Neighbour[] {
  return [...links]
    .map(([file, typeOnly]) => ({ file, typeOnly }))
    .toSorted((left, right) => (pathOf(graph, left.file) < pathOf(graph, right.file) ? -1 : 1));
}

export function hotNeighbours(graph: Graph, file: number, hideTests: boolean): HotNeighbours {
  const importers = new Map<number, boolean>();
  const imports = new Map<number, boolean>();
  for (const edge of graph.edges) {
    const isType = edge.kind === 'type';
    if (edge.to === file && isShown(graph, hideTests, edge.from)) {
      remember(importers, edge.from, isType);
    }
    if (edge.from === file && isShown(graph, hideTests, edge.to)) {
      remember(imports, edge.to, isType);
    }
  }
  return {
    importers: sortedNeighbours(graph, importers),
    imports: sortedNeighbours(graph, imports),
  };
}
