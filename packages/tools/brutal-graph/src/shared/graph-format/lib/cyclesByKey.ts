import type { DiffCycle, Graph, PathMapper } from '#src/shared/graph-format/GraphTypes.ts';
import { cycleComponents } from '#src/shared/graph-format/lib/cycleComponents.ts';

function cycleOf(graph: Graph, members: Set<number>, pathOf: PathMapper): DiffCycle {
  const files = [...members].flatMap((index) => {
    const path = graph.files[index]?.path;
    return path === undefined ? [] : [pathOf(path)];
  });
  return { files: files.toSorted() };
}

export function cyclesByKey(graph: Graph, pathOf: PathMapper): Map<string, DiffCycle> {
  const cycles = [...cycleComponents(graph).values()].map((members) =>
    cycleOf(graph, members, pathOf),
  );
  return new Map(cycles.map((cycle) => [cycle.files.join('\0'), cycle] as const));
}
