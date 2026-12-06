import type { Focus, InfoPanelModel, Structure, ViewState } from '#src/features/app/AppTypes.ts';
import { infoActions } from '#src/features/app/lib/infoActions.ts';
import { infoLists } from '#src/features/app/lib/infoLists.ts';
import { infoModel } from '#src/features/app/lib/infoModel.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function infoPanel(
  graph: Graph,
  structure: Structure,
  focus: Focus | null,
  state: ViewState,
): InfoPanelModel {
  const info = infoModel(graph, structure, focus, state);
  const file = info.file === null ? undefined : graph.files[info.file];
  return {
    kind: info.subtitle,
    title: info.title,
    facts: info.facts,
    actions: infoActions(structure, state),
    lists: infoLists(graph, info.lists),
    source: file === undefined ? null : { path: file.path, content: file.content ?? null },
  };
}
