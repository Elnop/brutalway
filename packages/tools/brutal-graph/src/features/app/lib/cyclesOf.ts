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

function computed(graph: Graph, hideTests: boolean): number[][] {
  const edges = hideTests
    ? graph.edges.filter((edge) => !isTestFile(graph, edge.from) && !isTestFile(graph, edge.to))
    : graph.edges;
  return sorted(graph, stronglyConnected(graph.files.length, edges));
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
