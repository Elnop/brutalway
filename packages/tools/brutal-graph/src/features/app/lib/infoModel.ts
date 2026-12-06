import type { Focus, InfoModel, Structure, ViewState } from '#src/features/app/AppTypes.ts';
import { fileInfo } from '#src/features/app/lib/fileInfo.ts';
import { itemInfo } from '#src/features/app/lib/itemInfo.ts';
import { itemOf } from '#src/features/app/lib/itemOf.ts';
import { overviewInfo } from '#src/features/app/lib/overviewInfo.ts';
import { visibleEdges } from '#src/features/app/lib/visibleEdges.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function infoModel(
  graph: Graph,
  structure: Structure,
  focus: Focus | null,
  state: ViewState,
): InfoModel {
  const scope = { graph, structure, edges: visibleEdges(graph, structure), state };
  const item =
    focus === null || state.selected === null ? undefined : itemOf(structure, state.selected);
  if (focus === null || item === undefined) {
    return overviewInfo(scope);
  }
  return item.kind === 'file' ? fileInfo(scope, item.file, focus) : itemInfo(scope, item, focus);
}
