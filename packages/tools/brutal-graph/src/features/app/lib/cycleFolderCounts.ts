import { ancestorsOf } from '#src/features/app/lib/ancestorsOf.ts';
import { parentOf } from '#src/features/app/lib/parentOf.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const counts = new WeakMap<Graph, Map<string, number>>();

function foldersOf(graph: Graph, file: number): string[] {
  return ['', ...ancestorsOf(parentOf(graph.files[file]?.path ?? ''))];
}

function computeCounts(graph: Graph): Map<string, number> {
  const perFolder = new Map<string, number>();
  for (const edge of graph.edges.filter((candidate) => candidate.cycle)) {
    const touched = new Set([...foldersOf(graph, edge.from), ...foldersOf(graph, edge.to)]);
    for (const folder of touched) {
      perFolder.set(folder, (perFolder.get(folder) ?? 0) + 1);
    }
  }
  return perFolder;
}

export function cycleFolderCounts(graph: Graph): Map<string, number> {
  const known = counts.get(graph);
  if (known !== undefined) {
    return known;
  }
  const computed = computeCounts(graph);
  counts.set(graph, computed);
  return computed;
}
