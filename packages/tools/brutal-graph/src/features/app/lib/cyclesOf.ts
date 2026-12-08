import { cycleGroups } from '#src/features/app/lib/cycleGroups.ts';
import { pathComparator } from '#src/features/app/lib/pathComparator.ts';
import { stronglyConnected } from '#src/features/app/lib/stronglyConnected.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const shownCycles = new WeakMap<Graph, number[][]>();
const hiddenCycles = new WeakMap<Graph, number[][]>();

function sorted(graph: Graph, cycles: number[][]): number[][] {
  const compare = pathComparator(graph);
  return cycles
    .map((cycle) => cycle.toSorted(compare))
    .toSorted(
      (left, right) => right.length - left.length || compare(left[0] ?? -1, right[0] ?? -1),
    );
}

function isTestFile(graph: Graph, file: number): boolean {
  return graph.files[file]?.role === 'test';
}

function withoutTests(graph: Graph): number[][] {
  const edges = graph.edges.filter(
    (edge) => !isTestFile(graph, edge.from) && !isTestFile(graph, edge.to),
  );
  return stronglyConnected(graph.files.length, edges);
}

function computed(graph: Graph, hideTests: boolean): number[][] {
  const hasTests = graph.files.some((file) => file.role === 'test');
  return sorted(graph, hideTests && hasTests ? withoutTests(graph) : cycleGroups(graph).groups);
}

export function cyclesOf(graph: Graph, hideTests: boolean): number[][] {
  const memo = hideTests ? hiddenCycles : shownCycles;
  const known = memo.get(graph);
  if (known !== undefined) {
    return known;
  }
  const cycles = computed(graph, hideTests);
  memo.set(graph, cycles);
  return cycles;
}
