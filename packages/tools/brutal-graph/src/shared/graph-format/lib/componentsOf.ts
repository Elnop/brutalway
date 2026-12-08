import { visit } from '#src/shared/graph-format/lib/visit.ts';
import type { Edge, SccWalk } from '#src/shared/graph-format/GraphTypes.ts';

export function componentsOf(fileCount: number, edges: Edge[]): number[] {
  const successors: number[][] = Array.from({ length: fileCount }, () => []);
  for (const edge of edges) {
    successors[edge.from]?.push(edge.to);
  }
  const walk: SccWalk = {
    order: Array.from({ length: fileCount }, () => -1),
    low: Array.from({ length: fileCount }, () => 0),
    onStack: Array.from({ length: fileCount }, () => false),
    stack: [],
    component: Array.from({ length: fileCount }, () => -1),
    counter: 0,
    componentCount: 0,
  };
  for (let node = 0; node < fileCount; node += 1) {
    if (walk.order[node] === -1) {
      visit(node, successors, walk);
    }
  }
  return walk.component;
}
