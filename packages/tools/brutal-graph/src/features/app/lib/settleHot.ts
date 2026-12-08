import type { HotState } from '#src/features/app/AppTypes.ts';
import { hotIndexOf } from '#src/features/app/lib/hotIndexOf.ts';
import { hotNeighbourhood } from '#src/features/app/lib/hotNeighbourhood.ts';
import { hotRows } from '#src/features/app/lib/hotRows.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function centreOf(graph: Graph, state: HotState): number | null {
  const rows = hotRows(graph, !state.showTests, state.measure);
  return rows[hotIndexOf(rows, state.file)]?.file ?? null;
}

function rankedFile(graph: Graph, state: HotState): number | null {
  const rows = hotRows(graph, !state.showTests, state.measure);
  return rows.some((row) => row.file === state.file) ? state.file : null;
}

export function settleHot(graph: Graph, before: HotState, after: HotState): HotState {
  const next = { ...after, file: rankedFile(graph, after) };
  const centre = centreOf(graph, next);
  if (centre !== centreOf(graph, before)) {
    return { ...next, by: [], imp: [], selected: null };
  }
  const valid = hotNeighbourhood(graph, centre, !next.showTests);
  return { ...next, selected: valid.includes(next.selected ?? -1) ? next.selected : null };
}
