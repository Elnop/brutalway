import type { TreeRow, ViewState } from '#src/features/app/AppTypes.ts';
import { folderIndex } from '#src/features/app/lib/folderIndex.ts';
import { treeRows } from '#src/features/app/lib/treeRows.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function treeRowsOf(graph: Graph, state: ViewState): TreeRow[] {
  return treeRows(graph, state, folderIndex(graph, state.hideTests));
}
