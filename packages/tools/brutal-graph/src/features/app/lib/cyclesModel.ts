import type { CyclesModel, CyclesState } from '#src/features/app/AppTypes.ts';
import { cycleEdges } from '#src/features/app/lib/cycleEdges.ts';
import { cycleIndexOf } from '#src/features/app/lib/cycleIndexOf.ts';
import { cycleLabel } from '#src/features/app/lib/cycleLabel.ts';
import { cyclesOf } from '#src/features/app/lib/cyclesOf.ts';
import { hiddenCycleCount } from '#src/features/app/lib/hiddenCycleCount.ts';
import { ringLayout } from '#src/features/app/lib/ringLayout.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function cyclesModel(graph: Graph, state: CyclesState): CyclesModel {
  const cycles = cyclesOf(graph, !state.showTests);
  const index = cycleIndexOf(cycles, state.anchor);
  const current = cycles[index];
  return {
    cycles,
    index,
    position: current === undefined ? '' : `${index + 1}/${cycles.length}`,
    rows: cycles.map((cycle) => ({
      label: cycleLabel(graph, cycle),
      size: cycle.length,
      first: cycle[0] ?? 0,
    })),
    hiddenWithTests: state.showTests ? 0 : hiddenCycleCount(graph),
    drawing: current === undefined ? null : ringLayout(current, cycleEdges(graph, current)),
  };
}
