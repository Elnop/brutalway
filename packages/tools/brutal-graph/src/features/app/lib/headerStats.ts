import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import { shownCounts } from '#src/shared/graph-format/lib/shownCounts.ts';

export function headerStats(graph: Graph, hideTests: boolean): string {
  const { files, imports } = shownCounts(graph, hideTests);
  return `${files} fichiers · ${imports} imports`;
}
