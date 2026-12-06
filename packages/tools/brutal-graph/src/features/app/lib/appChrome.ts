import { NO_SEARCH_RESULT } from '#src/features/app/AppConfig.ts';
import type { AppChrome, SceneView, TreeModel, ViewState } from '#src/features/app/AppTypes.ts';
import { budgetControl } from '#src/features/app/lib/budgetControl.ts';
import { crumbsOf } from '#src/features/app/lib/crumbsOf.ts';
import { depthBar } from '#src/features/app/lib/depthBar.ts';
import { folderIndex } from '#src/features/app/lib/folderIndex.ts';
import { headerStats } from '#src/features/app/lib/headerStats.ts';
import { infoPanel } from '#src/features/app/lib/infoPanel.ts';
import { legendEntries } from '#src/features/app/lib/legendEntries.ts';
import { parentOf } from '#src/features/app/lib/parentOf.ts';
import { treeEntries } from '#src/features/app/lib/treeEntries.ts';
import { treeRows } from '#src/features/app/lib/treeRows.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function treeModel(graph: Graph, state: ViewState): TreeModel {
  const rows = treeRows(graph, state, folderIndex(graph, state.hideTests));
  const noMatch = rows.length === 0 && state.query.trim() !== '';
  return {
    label: graph.repo.label,
    query: state.query,
    entries: treeEntries(graph, rows),
    emptyText: noMatch ? NO_SEARCH_RESULT : null,
  };
}

export function appChrome(
  graph: Graph,
  state: ViewState,
  view: Pick<SceneView, 'structure' | 'focus'>,
  title: string,
): AppChrome {
  return {
    header: {
      title,
      project: graph.repo.label,
      stats: headerStats(graph, state.hideTests),
      hideInactive: state.hideInactive,
      hideTests: state.hideTests,
    },
    trail: {
      crumbs: crumbsOf(state.cwd, graph.repo.label),
      parent: state.cwd === '' ? null : parentOf(state.cwd),
    },
    tree: treeModel(graph, state),
    info: infoPanel(graph, view.structure, view.focus, state),
    depth: view.focus === null ? null : depthBar(view.focus, state.depth),
    budget: budgetControl(graph, state),
    legend: legendEntries(graph, view.structure),
  };
}
