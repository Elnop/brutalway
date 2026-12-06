import type { FolderIndex, ViewState } from '#src/features/app/AppTypes.ts';
import { ancestorsOf } from '#src/features/app/lib/ancestorsOf.ts';
import { buildStructure } from '#src/features/app/lib/buildStructure.ts';
import { folderIndex } from '#src/features/app/lib/folderIndex.ts';
import { goState } from '#src/features/app/lib/goState.ts';
import { isInside } from '#src/features/app/lib/isInside.ts';
import { parentOf } from '#src/features/app/lib/parentOf.ts';
import { stateStructure } from '#src/features/app/lib/stateStructure.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function showsFile(graph: Graph, index: FolderIndex, cwd: string, file: number): boolean {
  const overrides = { expanded: new Set<string>(), collapsed: new Set<string>() };
  return buildStructure(graph, index, { cwd, overrides }).leafOf.get(file) === `f:${file}`;
}

function shownFolder(graph: Graph, state: ViewState, file: number, own: string): string {
  const index = folderIndex(graph, state.hideTests);
  const candidates = own === '' ? [] : [...ancestorsOf(parentOf(own)).toReversed(), ''];
  return candidates.find((cwd) => showsFile(graph, index, cwd, file)) ?? own;
}

function revealedInside(graph: Graph, state: ViewState, file: number, own: string): ViewState {
  const selected = `f:${file}`;
  if (stateStructure(graph, state).leafOf.get(file) === selected) {
    return { ...state, selected };
  }
  const path = ancestorsOf(own).filter(
    (folder) => folder !== state.cwd && isInside(state.cwd, folder),
  );
  return {
    ...state,
    selected,
    expanded: new Set([...state.expanded, ...path]),
    collapsed: new Set([...state.collapsed].filter((folder) => !path.includes(folder))),
  };
}

export function revealedState(graph: Graph, state: ViewState, file: number): ViewState {
  const entry = graph.files[file];
  if (entry === undefined) {
    return state;
  }
  const own = parentOf(entry.path);
  const opened = {
    ...state,
    hideTests: state.hideTests && entry.role !== 'test',
    treeOpen: new Set([...state.treeOpen, ...ancestorsOf(own)]),
  };
  if (isInside(state.cwd, entry.path)) {
    return revealedInside(graph, opened, file, own);
  }
  return goState(opened, shownFolder(graph, opened, file, own), `f:${file}`);
}
