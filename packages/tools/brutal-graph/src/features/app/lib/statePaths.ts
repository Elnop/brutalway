import type { ImportPaths, ViewState } from '#src/features/app/AppTypes.ts';
import { fileOfKey } from '#src/features/app/lib/fileOfKey.ts';
import { importPaths } from '#src/features/app/lib/importPaths.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function statePaths(graph: Graph, state: ViewState): ImportPaths | null {
  const from = fileOfKey(state.selected);
  const to = fileOfKey(state.target);
  return from === null || to === null ? null : importPaths(graph, from, to, state.hideTests);
}

export function browsedPath(graph: Graph, state: ViewState): number[] | null {
  return statePaths(graph, state)?.paths[state.pathIndex] ?? null;
}
