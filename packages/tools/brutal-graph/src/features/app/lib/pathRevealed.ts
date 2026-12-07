import type { ViewState } from '#src/features/app/AppTypes.ts';
import { ancestorsOf } from '#src/features/app/lib/ancestorsOf.ts';
import { goState } from '#src/features/app/lib/goState.ts';
import { isInside } from '#src/features/app/lib/isInside.ts';
import { parentOf } from '#src/features/app/lib/parentOf.ts';
import { browsedPath } from '#src/features/app/lib/statePaths.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function commonFolder(folders: string[]): string {
  const [first = [], ...others] = folders.map((folder) => ancestorsOf(folder));
  const shared = first.filter((ancestor) => others.every((list) => list.includes(ancestor)));
  return shared.at(-1) ?? '';
}

function withinFolder(state: ViewState, paths: string[]): ViewState {
  if (paths.every((path) => isInside(state.cwd, path))) {
    return state;
  }
  return goState(state, commonFolder(paths.map(parentOf)), state.selected ?? undefined);
}

export function pathRevealed(graph: Graph, state: ViewState): ViewState {
  const path = browsedPath(graph, state);
  if (path === null) {
    return state;
  }
  const paths = path.map((file) => graph.files[file]?.path ?? '');
  const inside = withinFolder(state, paths);
  const folders = paths
    .flatMap((entry) => ancestorsOf(parentOf(entry)))
    .filter((folder) => folder !== inside.cwd && isInside(inside.cwd, folder));
  return {
    ...inside,
    hideTests: inside.hideTests && !path.some((file) => graph.files[file]?.role === 'test'),
    expanded: new Set([...inside.expanded, ...folders]),
    collapsed: new Set([...inside.collapsed].filter((folder) => !folders.includes(folder))),
  };
}
