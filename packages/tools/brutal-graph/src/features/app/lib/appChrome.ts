import { NO_SEARCH_RESULT } from '#src/features/app/configs/AppConfig.ts';
import type {
  AppChrome,
  ChromeShell,
  LayerScope,
  SceneView,
  SettingsModel,
  TreeModel,
  ViewState,
} from '#src/features/app/AppTypes.ts';
import { budgetControl } from '#src/features/app/lib/budgetControl.ts';
import { crumbsOf } from '#src/features/app/lib/crumbsOf.ts';
import { depthBar } from '#src/features/app/lib/depthBar.ts';
import { externalsControl } from '#src/features/app/lib/externalsControl.ts';
import { folderIndex } from '#src/features/app/lib/folderIndex.ts';
import { headerStats } from '#src/features/app/lib/headerStats.ts';
import { inactiveText } from '#src/features/app/lib/inactiveDefault.ts';
import { infoPanel } from '#src/features/app/lib/infoPanel.ts';
import { layerChoices } from '#src/features/app/lib/layerChoices.ts';
import { layerHeader } from '#src/features/app/lib/layerHeader.ts';
import { layerDetails } from '#src/features/app/lib/layerDetails.ts';
import { layerLegend } from '#src/features/app/lib/layerLegend.ts';
import { legendEntries } from '#src/features/app/lib/legendEntries.ts';
import { treeEntries } from '#src/features/app/lib/treeEntries.ts';
import { treeRows } from '#src/features/app/lib/treeRows.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function treeModel(graph: Graph, state: ViewState): TreeModel {
  const rows = treeRows(graph, state, folderIndex(graph, state.hideTests));
  const noMatch = rows.length === 0 && state.query.trim() !== '';
  return {
    label: 'Arborescence',
    query: state.query,
    entries: treeEntries(graph, rows),
    emptyText: noMatch ? NO_SEARCH_RESULT : null,
  };
}

function settingsModel(state: ViewState, scope: LayerScope): SettingsModel {
  return {
    open: state.showSettings,
    hideInactive: state.hideInactive,
    inactiveText: inactiveText(scope),
    hideTests: state.hideTests,
    externals: externalsControl(state.ext),
  };
}

export function appChrome(
  graph: Graph,
  state: ViewState,
  view: Pick<SceneView, 'structure' | 'focus'>,
  shell: ChromeShell,
): AppChrome {
  return {
    header: {
      stats: headerStats(graph, state.hideTests),
      figures: layerHeader(shell.layers.composed),
    },
    settings: settingsModel(state, shell.layers.scope),
    trail: { crumbs: crumbsOf(state.cwd, shell.title) },
    tree: treeModel(graph, state),
    info: infoPanel(graph, view, state, layerDetails(shell.layers.composed)),
    depth: view.focus === null ? null : depthBar(view.focus, state.depth),
    budget: budgetControl(graph, state),
    legend: [...legendEntries(graph, view.structure), ...layerLegend(shell.layers.composed)],
    layers: layerChoices(shell.layers),
  };
}
