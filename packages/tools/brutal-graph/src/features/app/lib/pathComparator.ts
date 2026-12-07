import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function pathComparator(graph: Graph): (left: number, right: number) => number {
  return (left, right) => {
    const leftPath = graph.files[left]?.path ?? '';
    const rightPath = graph.files[right]?.path ?? '';
    if (leftPath === rightPath) {
      return 0;
    }
    return leftPath < rightPath ? -1 : 1;
  };
}
