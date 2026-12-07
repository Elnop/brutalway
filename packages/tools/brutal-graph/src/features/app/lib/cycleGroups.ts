import type { CycleIndex } from '#src/features/app/AppTypes.ts';
import { cycleComponents } from '#src/shared/graph-format/lib/cycleComponents.ts';
import { pathComparator } from '#src/features/app/lib/pathComparator.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const indexes = new WeakMap<Graph, CycleIndex>();

function computeGroups(graph: Graph): number[][] {
  const compare = pathComparator(graph);
  return [...cycleComponents(graph).values()]
    .map((members) => [...members].toSorted(compare))
    .toSorted((left, right) => compare(left[0] ?? -1, right[0] ?? -1));
}

function computeIndex(graph: Graph): CycleIndex {
  const groups = computeGroups(graph);
  const groupOf = new Map(
    groups.flatMap((group, position) => group.map((file) => [file, position] as const)),
  );
  return { groups, groupOf };
}

export function cycleGroups(graph: Graph): CycleIndex {
  const known = indexes.get(graph);
  if (known !== undefined) {
    return known;
  }
  const computed = computeIndex(graph);
  indexes.set(graph, computed);
  return computed;
}
