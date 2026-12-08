import type { HotEvent, HotState } from '#src/features/app/AppTypes.ts';
import { hotIndexOf } from '#src/features/app/lib/hotIndexOf.ts';
import { hotRows } from '#src/features/app/lib/hotRows.ts';
import { settleHot } from '#src/features/app/lib/settleHot.ts';
import { toggleGroup } from '#src/features/app/lib/toggleGroup.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function landed(state: HotState, file: number | null): HotState {
  return { ...state, file, by: [], imp: [], selected: null };
}

function stepped(graph: Graph, state: HotState, by: 1 | -1): HotState {
  const rows = hotRows(graph, !state.showTests, state.measure);
  if (rows.length === 0) {
    return state;
  }
  const next = (hotIndexOf(rows, state.file) + by + rows.length) % rows.length;
  return landed(state, next === 0 ? null : (rows[next]?.file ?? null));
}

export function hotState(graph: Graph, state: HotState, event: HotEvent): HotState {
  switch (event.type) {
    case 'pick':
      return landed(
        state,
        hotRows(graph, !state.showTests, state.measure)[0]?.file === event.file ? null : event.file,
      );
    case 'step':
      return stepped(graph, state, event.by);
    case 'measure':
      return settleHot(graph, state, { ...state, measure: event.measure });
    case 'open':
      return toggleGroup(state, event, true);
    case 'close':
      return toggleGroup(state, event, false);
    case 'select':
      return { ...state, selected: event.file };
    case 'tests':
      return settleHot(graph, state, { ...state, showTests: event.show });
  }
}
