import type { CyclesEvent, CyclesState } from '#src/features/app/AppTypes.ts';
import { cycleIndexOf } from '#src/features/app/lib/cycleIndexOf.ts';
import { cyclesOf } from '#src/features/app/lib/cyclesOf.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function landed(graph: Graph, state: CyclesState, index: number): CyclesState {
  const first = cyclesOf(graph, !state.showTests)[index]?.[0];
  return { ...state, anchor: index === 0 || first === undefined ? null : first, selected: null };
}

function stepped(graph: Graph, state: CyclesState, by: 1 | -1): CyclesState {
  const cycles = cyclesOf(graph, !state.showTests);
  if (cycles.length === 0) {
    return state;
  }
  const current = cycleIndexOf(cycles, state.anchor);
  return landed(graph, state, (current + by + cycles.length) % cycles.length);
}

function withTests(graph: Graph, state: CyclesState, show: boolean): CyclesState {
  const cycles = cyclesOf(graph, !show);
  const anchored =
    state.anchor !== null && cycles.some((cycle) => cycle.includes(state.anchor ?? -1));
  const anchor = anchored ? state.anchor : null;
  const chosen = cycles[cycleIndexOf(cycles, anchor)] ?? [];
  const kept = state.selected !== null && chosen.includes(state.selected);
  return { anchor, selected: kept ? state.selected : null, showTests: show };
}

export function cyclesState(graph: Graph, state: CyclesState, event: CyclesEvent): CyclesState {
  switch (event.type) {
    case 'pick':
      return landed(graph, state, event.cycle);
    case 'step':
      return stepped(graph, state, event.by);
    case 'select':
      return { ...state, selected: event.file };
    case 'tests':
      return withTests(graph, state, event.show);
  }
}
