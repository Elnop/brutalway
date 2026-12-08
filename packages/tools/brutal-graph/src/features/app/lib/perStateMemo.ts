import type { Structure, ViewState } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type PerContext<Context> = Map<Context, Structure>;

export function perStateMemo<Context>(
  compute: (graph: Graph, state: ViewState, context: Context) => Structure,
): (graph: Graph, state: ViewState, context: Context) => Structure {
  const known = new WeakMap<Graph, WeakMap<ViewState, PerContext<Context>>>();
  return (graph, state, context) => {
    const perState = known.get(graph) ?? new WeakMap<ViewState, PerContext<Context>>();
    known.set(graph, perState);
    const perContext = perState.get(state) ?? new Map<Context, Structure>();
    perState.set(state, perContext);
    const cached = perContext.get(context);
    if (cached !== undefined) {
      return cached;
    }
    const computed = compute(graph, state, context);
    perContext.set(context, computed);
    return computed;
  };
}
