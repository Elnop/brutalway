import type { InfoPanelModel } from '#src/features/app/AppTypes.ts';
import { fileBasics } from '#src/features/app/lib/fileBasics.ts';
import { infoLists } from '#src/features/app/lib/infoLists.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function filePanel(graph: Graph, file: number, hideTests: boolean): InfoPanelModel {
  const basics = fileBasics(graph, file, hideTests);
  const entry = graph.files[file];
  return {
    kind: basics.subtitle,
    title: basics.title,
    facts: basics.facts,
    actions: [],
    path: null,
    lists: infoLists(graph, basics.lists),
    uses: [],
    source: entry === undefined ? null : { path: entry.path, content: entry.content ?? null },
  };
}
