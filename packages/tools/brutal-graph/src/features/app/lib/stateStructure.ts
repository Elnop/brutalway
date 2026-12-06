import type { Structure, ViewState } from '#src/features/app/AppTypes.ts';
import { buildStructure } from '#src/features/app/lib/buildStructure.ts';
import { folderIndex } from '#src/features/app/lib/folderIndex.ts';
import { readableBudget } from '#src/features/app/lib/readableBudget.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function stateStructure(graph: Graph, state: ViewState): Structure {
  const budget =
    state.frame === null
      ? {}
      : {
          budget: readableBudget(
            graph,
            { cwd: state.cwd, hideTests: state.hideTests },
            state.frame,
          ),
        };
  return buildStructure(graph, folderIndex(graph, state.hideTests), {
    cwd: state.cwd,
    overrides: { expanded: state.expanded, collapsed: state.collapsed },
    ...budget,
  });
}
