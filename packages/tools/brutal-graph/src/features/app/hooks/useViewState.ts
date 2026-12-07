import { useMemo, useReducer } from 'react';
import type { ViewAction, ViewState } from '#src/features/app/AppTypes.ts';
import { budgetChangeHandler } from '#src/features/app/lib/budgetChangeHandler.ts';
import { readStoredBudget } from '#src/features/app/lib/budgetStorage.ts';
import { isNarrowViewport } from '#src/features/app/lib/isNarrowViewport.ts';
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

export function useViewState(graph: Graph): ViewStateModel {
  const [state, dispatch] = useReducer(
    (current: ViewState, action: ViewAction) => viewReducer(graph, current, action),
    undefined,
    startingState,
  );
  const onBudgetChange = useMemo(() => budgetChangeHandler(dispatch), []);
  return { state, dispatch, onBudgetChange };
}
