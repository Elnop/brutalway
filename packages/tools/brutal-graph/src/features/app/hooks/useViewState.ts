import { useCallback, useReducer } from 'react';
import type { ViewAction, ViewState } from '#src/features/app/AppTypes.ts';
import { clampBudget } from '#src/features/app/lib/budgetSetting.ts';
import { readStoredBudget, storeBudget } from '#src/features/app/lib/budgetStorage.ts';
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

export function useViewState(graph: Graph): [ViewState, (action: ViewAction) => void] {
  const [state, dispatch] = useReducer(
    (current: ViewState, action: ViewAction) => viewReducer(graph, current, action),
    undefined,
    startingState,
  );
  const onBudgetChange = useCallback((value: number | null) => {
    dispatch({ type: 'budget', value });
    storeBudget(value === null ? null : clampBudget(value));
  }, []);
  const act = useCallback(
    (action: ViewAction) =>
      action.type === 'budget' ? onBudgetChange(action.value) : dispatch(action),
    [onBudgetChange],
  );
  return [state, act];
}
