import type { PathAction, ViewState } from '#src/features/app/AppTypes.ts';
import { fileOfKey } from '#src/features/app/lib/fileOfKey.ts';
import { revealedState } from '#src/features/app/lib/revealedState.ts';
import { statePaths } from '#src/features/app/lib/statePaths.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function targeted(graph: Graph, state: ViewState, file: number | null): ViewState {
  const entry = file === null ? undefined : graph.files[file];
  const usable = entry !== undefined && fileOfKey(state.selected) !== null;
  if (!usable) {
    return { ...state, target: null, picking: false, pathIndex: 0 };
  }
  return {
    ...state,
    target: `f:${file}`,
    picking: false,
    showInfo: true,
    pathIndex: 0,
    hideTests: state.hideTests && entry.role !== 'test',
  };
}

function stepped(graph: Graph, state: ViewState, step: number): ViewState {
  const count = statePaths(graph, state)?.paths.length ?? 0;
  return count === 0 ? state : { ...state, pathIndex: (state.pathIndex + step + count) % count };
}

function swapped(graph: Graph, state: ViewState): ViewState {
  const file = fileOfKey(state.target);
  return file === null
    ? state
    : { ...revealedState(graph, state, file), target: state.selected, pathIndex: 0 };
}

function fromPrevious(graph: Graph, state: ViewState): ViewState {
  const { previousFile } = state;
  const file = fileOfKey(state.selected);
  if (file === null || fileOfKey(previousFile) === null) {
    return state;
  }
  const source = fileOfKey(previousFile) ?? file;
  return targeted(graph, { ...revealedState(graph, state, source), previousFile: null }, file);
}

export function pathState(graph: Graph, state: ViewState, action: PathAction): ViewState {
  switch (action.type) {
    case 'pick':
      return { ...state, picking: action.open && fileOfKey(state.selected) !== null };
    case 'target':
      return targeted(graph, state, action.file);
    case 'pathStep':
      return stepped(graph, state, action.step);
    case 'pathReverse':
      return swapped(graph, state);
    case 'pathFromPrevious':
      return fromPrevious(graph, state);
    case 'focusStep':
      return {
        ...state,
        stepFocus: { file: action.file, count: (state.stepFocus?.count ?? 0) + 1 },
      };
  }
}
