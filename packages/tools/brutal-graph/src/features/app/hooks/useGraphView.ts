import { useMemo } from 'react';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import type {
  AppChrome,
  AppInput,
  SceneActions,
  SceneView,
  ViewAction,
  ViewState,
} from '#src/features/app/AppTypes.ts';
import { useLinkSync } from '#src/features/app/hooks/useLinkSync.ts';
import { useSceneChrome } from '#src/features/app/hooks/useSceneChrome.ts';
import { isGhostKey } from '#src/features/app/lib/isGhostKey.ts';
import { useViewState } from '#src/features/app/hooks/useViewState.ts';

type GraphViewModel = {
  state: ViewState;
  dispatch: (action: ViewAction) => void;
  onBudgetChange: (value: number | null) => void;
  scene: SceneView;
  chrome: AppChrome;
  actions: SceneActions;
};

function sceneActions(dispatch: (action: ViewAction) => void, head: Graph): SceneActions {
  return {
    onSelect: (key) => {
      if (!isGhostKey(key, head)) {
        dispatch({ type: 'select', key });
      }
    },
    onEnter: (key) => {
      if (!isGhostKey(key, head)) {
        dispatch({ type: 'enter', key });
      }
    },
    onExpand: (path) => dispatch({ type: 'expand', path }),
    onCollapse: (path) => dispatch({ type: 'collapse', path }),
  };
}

export function useGraphView(input: AppInput): GraphViewModel {
  const model = useViewState(input.graph, input.scope, input.link?.fragment);
  const sync = useMemo(
    () => ({
      link: input.link,
      graph: input.graph,
      state: model.state,
      dispatch: model.dispatch,
      scope: input.scope,
    }),
    [input.link, input.graph, model.state, model.dispatch, input.scope],
  );
  useLinkSync(sync);
  const shown = useSceneChrome(input, model.state, model.dispatch);
  const actions = useMemo(
    () => sceneActions(model.dispatch, input.graph),
    [model.dispatch, input.graph],
  );
  return { ...model, ...shown, actions };
}
