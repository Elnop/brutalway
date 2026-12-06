import type { Structure } from '#src/features/app/AppTypes.ts';
import { isInside } from '#src/features/app/lib/isInside.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function pathOf(graph: Graph, file: number): string {
  return graph.files[file]?.path ?? '';
}

export function filesUnder(graph: Graph, structure: Structure, path: string): number[] {
  return [...structure.leafOf.keys()]
    .filter((file) => isInside(path, pathOf(graph, file)))
    .toSorted((left, right) => pathOf(graph, left).localeCompare(pathOf(graph, right)));
}
