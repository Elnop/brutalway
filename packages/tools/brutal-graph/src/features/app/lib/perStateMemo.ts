import type { Structure, ViewState } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function perStateMemo<Context>(
  compute: (graph: Graph, state: ViewState, context: Context) => Structure,
): (graph: Graph, state: ViewState, context: Context) => Structure {
  const known = new WeakMap<Graph, WeakMap<ViewState, Structure>>();
  return (graph, state, context) => {
    const perState = known.get(graph) ?? new WeakMap<ViewState, Structure>();
    known.set(graph, perState);
    const cached = perState.get(state);
    if (cached !== undefined) {
      return cached;
    }
    const computed = compute(graph, state, context);
    perState.set(state, computed);
    return computed;
  };
}
