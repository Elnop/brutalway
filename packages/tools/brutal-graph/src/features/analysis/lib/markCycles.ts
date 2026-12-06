import { componentsOf } from '#src/features/analysis/lib/componentsOf.ts';
import type { Edge } from '#src/features/analysis/types/CyclesTypes.ts';

export function markCycles(fileCount: number, edges: Edge[]): boolean[] {
  const component = componentsOf(fileCount, edges);
  const sizes = new Map<number, number>();
  for (const id of component) {
    sizes.set(id, (sizes.get(id) ?? 0) + 1);
  }
  return edges.map(
    (edge) =>
      edge.from === edge.to ||
      (component[edge.from] === component[edge.to] &&
        (sizes.get(component[edge.from] ?? -1) ?? 0) > 1),
  );
}
