import type { InfoList, InfoPanelModel, SceneView, ViewState } from '#src/features/app/AppTypes.ts';
import { infoActions } from '#src/features/app/lib/infoActions.ts';
import { infoLists } from '#src/features/app/lib/infoLists.ts';
import { externalUses } from '#src/features/app/lib/externalUses.ts';
import { pathPanel } from '#src/features/app/lib/pathPanel.ts';
import { infoModel } from '#src/features/app/lib/infoModel.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function infoPanel(
  graph: Graph,
  view: Pick<SceneView, 'structure' | 'focus'>,
  state: ViewState,
  layerLists: InfoList[],
): InfoPanelModel {
  const info = infoModel(graph, view.structure, view.focus, state);
  const file = info.file === null ? undefined : graph.files[info.file];
  return {
    kind: info.subtitle,
    title: info.title,
    facts: info.facts,
    actions: infoActions(graph, view.structure, state),
    path: pathPanel(graph, state),
    lists: infoLists(graph, [...info.lists, ...layerLists]),
    uses: info.file === null ? [] : externalUses(graph, info.file, state.ext),
    source: file === undefined ? null : { path: file.path, content: file.content ?? null },
  };
}
