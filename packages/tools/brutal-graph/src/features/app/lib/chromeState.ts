import type { ChromeAction, ViewState } from '#src/features/app/AppTypes.ts';

function toggled(set: ReadonlySet<string>, path: string): Set<string> {
  return set.has(path)
    ? new Set([...set].filter((entry) => entry !== path))
    : new Set([...set, path]);
}

export function chromeState(state: ViewState, action: ChromeAction): ViewState {
  switch (action.type) {
    case 'query':
      return { ...state, query: action.text };
    case 'toggleTreeDir':
      return { ...state, treeOpen: toggled(state.treeOpen, action.path) };
    case 'stage':
      return state.frame === null ? { ...state, frame: action.frame } : state;
    case 'settings':
      return {
        ...state,
        showSettings: action.open,
        showTree: action.open && state.exclusivePanels ? false : state.showTree,
      };
    case 'panel':
      return action.side === 'tree'
        ? {
            ...state,
            showTree: action.open,
            showSettings: action.open && state.exclusivePanels ? false : state.showSettings,
          }
        : { ...state, showInfo: action.open };
  }
}
