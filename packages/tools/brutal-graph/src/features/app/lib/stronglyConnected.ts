import type { Edge } from '#src/shared/graph-format/GraphTypes.ts';
import { componentsOf } from '#src/shared/graph-format/lib/componentsOf.ts';

function groupedByComponent(component: number[]): number[][] {
  const groups = new Map<number, number[]>();
  for (const [file, id] of component.entries()) {
    const group = groups.get(id) ?? [];
    group.push(file);
    groups.set(id, group);
  }
  return [...groups.values()];
}

export function stronglyConnected(fileCount: number, edges: Edge[]): number[][] {
  const selfLooping = new Set(
    edges.filter((edge) => edge.from === edge.to).map((edge) => edge.from),
  );
  return groupedByComponent(componentsOf(fileCount, edges)).filter(
    (group) => group.length > 1 || selfLooping.has(group[0] ?? -1),
  );
}
