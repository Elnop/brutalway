import type { Structure, ViewState } from '#src/features/app/AppTypes.ts';
import { buildStructure } from '#src/features/app/lib/buildStructure.ts';
import { folderIndex } from '#src/features/app/lib/folderIndex.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function stateStructure(graph: Graph, state: ViewState): Structure {
  return buildStructure(graph, folderIndex(graph, state.hideTests), {
    cwd: state.cwd,
    overrides: { expanded: state.expanded, collapsed: state.collapsed },
  });
}
