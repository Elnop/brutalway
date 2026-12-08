import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function comparePaths(left: string, right: string): number {
  if (left === right) {
    return 0;
  }
  return left < right ? -1 : 1;
}

export function pathComparator(graph: Graph): (left: number, right: number) => number {
  return (left, right) =>
    comparePaths(graph.files[left]?.path ?? '', graph.files[right]?.path ?? '');
}
