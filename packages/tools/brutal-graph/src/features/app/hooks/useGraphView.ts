import { useMemo } from 'react';
import type {
  AppChrome,
  SceneActions,
  SceneView,
  ViewAction,
  ViewState,
} from '#src/features/app/AppTypes.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import { useLinkSync } from '#src/features/app/hooks/useLinkSync.ts';
import { useViewState } from '#src/features/app/hooks/useViewState.ts';
import { appChrome } from '#src/features/app/lib/appChrome.ts';
import { sceneView } from '#src/features/app/lib/sceneView.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type GraphViewModel = {
  state: ViewState;
  dispatch: (action: ViewAction) => void;
  onBudgetChange: (value: number | null) => void;
  scene: SceneView;
  chrome: AppChrome;
  actions: SceneActions;
};

function sceneActions(dispatch: (action: ViewAction) => void): SceneActions {
  return {
    onSelect: (key) => dispatch({ type: 'select', key }),
    onEnter: (key) => dispatch({ type: 'enter', key }),
    onExpand: (path) => dispatch({ type: 'expand', path }),
    onCollapse: (path) => dispatch({ type: 'collapse', path }),
  };
}

export function useGraphView(graph: Graph, title: string, link?: LinkBinding): GraphViewModel {
  const { state, dispatch, onBudgetChange } = useViewState(graph, link?.fragment);
  useLinkSync({ link, graph, state, dispatch });
  const scene = useMemo(() => sceneView(graph, state), [graph, state]);
  const chrome = useMemo(() => appChrome(graph, state, scene, title), [graph, state, scene, title]);
  return {
    state,
    dispatch,
    onBudgetChange,
    scene,
    chrome,
    actions: useMemo(() => sceneActions(dispatch), [dispatch]),
  };
}
