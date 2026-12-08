import type { HotModel, HotState, SideBox } from '#src/features/app/AppTypes.ts';
import { arrangeSide } from '#src/features/app/lib/arrangeSide.ts';
import { hotIndexOf } from '#src/features/app/lib/hotIndexOf.ts';
import { hotLayout } from '#src/features/app/lib/hotLayout.ts';
import { hotNeighbours } from '#src/features/app/lib/hotNeighbours.ts';
import { hotRows } from '#src/features/app/lib/hotRows.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function sidesOf(
  graph: Graph,
  centre: number,
  state: HotState,
): { left: SideBox[]; right: SideBox[] } {
  const { importers, imports } = hotNeighbours(graph, centre, !state.showTests);
  return {
    left: arrangeSide(graph, imports, new Set(state.imp)),
    right: arrangeSide(graph, importers, new Set(state.by)),
  };
}

export function hotModel(graph: Graph, state: HotState): HotModel {
  const rows = hotRows(graph, !state.showTests, state.measure);
  const index = hotIndexOf(rows, state.file);
  const centre = rows[index]?.file ?? null;
  if (centre === null) {
    return { rows, index, position: '', centre, left: [], right: [], drawing: null };
  }
  const sides = sidesOf(graph, centre, state);
  const position = `${index + 1}/${rows.length}`;
  return { rows, index, position, centre, ...sides, drawing: hotLayout(sides.left, sides.right) };
}
