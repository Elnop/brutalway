import { useEffect, useMemo, useReducer } from 'react';
import type { ActionDispatch } from 'react';
import type {
  AppChrome,
  SceneActions,
  SceneView,
  ViewAction,
  ViewState,
} from '#src/features/app/AppTypes.ts';
import { appChrome } from '#src/features/app/lib/appChrome.ts';
import { sceneView } from '#src/features/app/lib/sceneView.ts';
import { isNarrowViewport } from '#src/features/app/lib/isNarrowViewport.ts';
import { readStoredBudget, storeBudget } from '#src/features/app/lib/budgetStorage.ts';
import { initialViewState, viewReducer } from '#src/features/app/lib/viewReducer.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type GraphViewModel = {
  state: ViewState;
  dispatch: ActionDispatch<[ViewAction]>;
  scene: SceneView;
  chrome: AppChrome;
  actions: SceneActions;
};

function sceneActions(dispatch: ActionDispatch<[ViewAction]>): SceneActions {
  return {
    onSelect: (key) => dispatch({ type: 'select', key }),
    onEnter: (key) => dispatch({ type: 'enter', key }),
    onExpand: (path) => dispatch({ type: 'expand', path }),
    onCollapse: (path) => dispatch({ type: 'collapse', path }),
  };
}

export function useGraphView(graph: Graph, title: string): GraphViewModel {
  const [state, dispatch] = useReducer(
    (current: ViewState, action: ViewAction) => viewReducer(graph, current, action),
    undefined,
    () => ({
      ...initialViewState(),
      budget: readStoredBudget(),
      showTree: !isNarrowViewport(),
      exclusivePanels: isNarrowViewport(),
    }),
  );
  useEffect(() => storeBudget(state.budget), [state.budget]);
  const scene = useMemo(() => sceneView(graph, state), [graph, state]);
  const chrome = useMemo(() => appChrome(graph, state, scene, title), [graph, state, scene, title]);
  const actions = useMemo(() => sceneActions(dispatch), []);
  return { state, dispatch, scene, chrome, actions };
}
