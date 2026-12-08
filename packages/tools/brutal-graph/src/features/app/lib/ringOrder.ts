import type { RingEdge } from '#src/features/app/AppTypes.ts';

function smallestUnvisited(files: number[], visited: Set<number>): number | undefined {
  return files.find((file) => !visited.has(file));
}

function nextOf(files: number[], edges: RingEdge[], visited: Set<number>, current: number): number {
  const successors = new Set(edges.filter((edge) => edge.from === current).map((edge) => edge.to));
  const next = files.find((file) => successors.has(file) && !visited.has(file));
  return next ?? smallestUnvisited(files, visited) ?? current;
}

export function ringOrder(files: number[], edges: RingEdge[]): number[] {
  const first = files[0];
  if (first === undefined) {
    return [];
  }
  const order = [first];
  const visited = new Set(order);
  while (order.length < files.length) {
    const next = nextOf(files, edges, visited, order.at(-1) ?? first);
    order.push(next);
    visited.add(next);
  }
  return order;
}
