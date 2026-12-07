import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function pathComparator(graph: Graph): (left: number, right: number) => number {
  return (left, right) =>
    (graph.files[left]?.path ?? '').localeCompare(graph.files[right]?.path ?? '');
}
