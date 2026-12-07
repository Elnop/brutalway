import type { ViewState } from '#src/features/app/AppTypes.ts';
import { canonicalKinds } from '#src/features/app/lib/canonicalKinds.ts';
import { keepVisibleSelection } from '#src/features/app/lib/keepVisibleSelection.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function externalsState(graph: Graph, state: ViewState, kinds: string[]): ViewState {
  return keepVisibleSelection(graph, { ...state, ext: canonicalKinds(kinds) });
}
