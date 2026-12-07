import type { ViewState } from '#src/features/app/AppTypes.ts';
import { fileOfKey } from '#src/features/app/lib/fileOfKey.ts';
import { closedWithTests } from '#src/features/app/lib/closedWithTests.ts';
import { pathRevealed } from '#src/features/app/lib/pathRevealed.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function targetIsUsable(graph: Graph, state: ViewState): boolean {
  const target = fileOfKey(state.target);
  const hidden = state.hideTests && graph.files[target ?? -1]?.role === 'test';
  return target !== null && !hidden && state.target !== state.selected;
}

function rememberedFile(previous: ViewState, next: ViewState): ViewState {
  const left = fileOfKey(previous.selected);
  const arrived = fileOfKey(next.selected);
  return left !== null && arrived !== null && left !== arrived
    ? { ...next, previousFile: previous.selected }
    : next;
}

function consistent(graph: Graph, state: ViewState): ViewState {
  const sourced = fileOfKey(state.selected) !== null;
  const target = sourced && targetIsUsable(graph, state) ? state.target : null;
  const picking = sourced && state.picking;
  const pathIndex = target === null ? 0 : state.pathIndex;
  const unchanged =
    target === state.target && picking === state.picking && pathIndex === state.pathIndex;
  return unchanged ? state : { ...state, target, picking, pathIndex };
}

function queryChanged(previous: ViewState, next: ViewState): boolean {
  return previous.selected !== next.selected || previous.target !== next.target;
}

export function settledPath(graph: Graph, previous: ViewState, next: ViewState): ViewState {
  const kept = consistent(graph, rememberedFile(previous, closedWithTests(graph, previous, next)));
  const fresh = kept.pathIndex === 0 && kept.stepFocus === null;
  const restarted =
    queryChanged(previous, kept) && !fresh ? { ...kept, pathIndex: 0, stepFocus: null } : kept;
  return queryChanged(previous, restarted) || restarted.pathIndex !== previous.pathIndex
    ? pathRevealed(graph, restarted)
    : restarted;
}
