import { PATH_TITLE, PICK_MESSAGE } from '#src/features/app/configs/AppConfig.ts';
import type { PathPanel, ViewState } from '#src/features/app/AppTypes.ts';
import {
  closePath,
  closePicking,
  browsingActions,
  pathButton,
} from '#src/features/app/lib/pathActions.ts';
import { fileOfKey } from '#src/features/app/lib/fileOfKey.ts';
import { statePaths } from '#src/features/app/lib/statePaths.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function pathOf(graph: Graph, key: string | null): string {
  return graph.files[fileOfKey(key) ?? -1]?.path ?? '';
}

function missingPath(graph: Graph, state: ViewState, reverse: boolean): PathPanel {
  const from = pathOf(graph, state.selected);
  const to = pathOf(graph, state.target);
  return {
    title: PATH_TITLE,
    message: `Aucun chemin d’import de ${from} vers ${to}`,
    position: null,
    steps: [],
    actions: [
      ...(reverse ? [pathButton('Voir le chemin inverse', { type: 'pathReverse' })] : []),
      closePath(),
    ],
  };
}

function foundPath(graph: Graph, state: ViewState, paths: number[][]): PathPanel {
  const files = paths[state.pathIndex] ?? [];
  return {
    title: PATH_TITLE,
    message: null,
    position: `Chemin ${state.pathIndex + 1} / ${paths.length}`,
    steps: files.map((file, step) => ({
      id: `step:${step}`,
      label: graph.files[file]?.path ?? '',
      file,
    })),
    actions: [...browsingActions(paths.length), closePath()],
  };
}

export function pathPanel(graph: Graph, state: ViewState): PathPanel | null {
  if (state.picking) {
    return {
      title: PATH_TITLE,
      message: PICK_MESSAGE,
      position: null,
      steps: [],
      actions: [closePicking()],
    };
  }
  const found = statePaths(graph, state);
  if (found === null) {
    return null;
  }
  return found.paths.length === 0
    ? missingPath(graph, state, found.reverse)
    : foundPath(graph, state, found.paths);
}
