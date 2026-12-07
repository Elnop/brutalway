import type { GraphEdge } from '#src/shared/graph-format/GraphTypes.ts';

export function rootOf(parents: number[], file: number): number {
  let current = file;
  while (parents[current] !== current) {
    parents[current] = parents[parents[current] ?? current] ?? current;
    current = parents[current] ?? current;
  }
  return current;
}

export function cycleParents(fileCount: number, cycleEdges: GraphEdge[]): number[] {
  const parents = Array.from({ length: fileCount }, (_, position) => position);
  for (const edge of cycleEdges) {
    parents[rootOf(parents, edge.from)] = rootOf(parents, edge.to);
  }
  return parents;
}
