import { useMemo, useReducer } from 'react';
import type { LayerScope, ViewAction, ViewState } from '#src/features/app/AppTypes.ts';
import { linkState } from '#src/features/app/lib/linkState.ts';
import { budgetChangeHandler } from '#src/features/app/lib/budgetChangeHandler.ts';
import { readStoredBudget } from '#src/features/app/lib/budgetStorage.ts';
import { isNarrowViewport } from '#src/features/app/lib/isNarrowViewport.ts';
import { readLink } from '#src/features/app/lib/readLink.ts';
import { initialViewState, viewReducer } from '#src/features/app/lib/viewReducer.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function startingState(): ViewState {
  return {
    ...initialViewState(),
    budget: readStoredBudget(),
    showTree: !isNarrowViewport(),
    exclusivePanels: isNarrowViewport(),
  };
}

type ViewStateModel = {
  state: ViewState;
  dispatch: (action: ViewAction) => void;
  onBudgetChange: (value: number | null) => void;
};

function seededState(graph: Graph, scope: LayerScope, fragment: string | undefined): ViewState {
  const starting = startingState();
  return fragment === undefined
    ? starting
    : linkState(graph, starting, readLink(fragment, graph, scope).state);
}

export function useViewState(graph: Graph, scope: LayerScope, fragment?: string): ViewStateModel {
  const [state, dispatch] = useReducer(
    (current: ViewState, action: ViewAction) => viewReducer(graph, current, action),
    fragment,
    (initial) => seededState(graph, scope, initial),
  );
  const onBudgetChange = useMemo(() => budgetChangeHandler(dispatch), []);
  return { state, dispatch, onBudgetChange };
}
