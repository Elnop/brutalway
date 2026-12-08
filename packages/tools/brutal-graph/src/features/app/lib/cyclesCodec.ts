import type { CyclesState, FindingCodec } from '#src/features/app/AppTypes.ts';
import { cycleIndexOf } from '#src/features/app/lib/cycleIndexOf.ts';
import { cyclesOf } from '#src/features/app/lib/cyclesOf.ts';
import { parseTests, strayEntries } from '#src/features/app/lib/fragmentValue.ts';
import { parseAnchor, parseSelected } from '#src/features/app/lib/parseCycleChoice.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const OWN_KEYS = new Set(['c', 'sel', 'tests']);

function parseCycles(
  record: FragmentRecord,
  graph: Graph,
): { state: CyclesState; ignored: string[] } {
  const tests = parseTests(record);
  const cycles = cyclesOf(graph, !tests.patch);
  const anchor = parseAnchor(record, graph, cycles);
  const chosen = cycles[cycleIndexOf(cycles, anchor.patch)] ?? [];
  const selected = parseSelected(record, graph, chosen);
  return {
    state: { anchor: anchor.patch, selected: selected.patch, showTests: tests.patch },
    ignored: [
      ...anchor.ignored,
      ...selected.ignored,
      ...tests.ignored,
      ...strayEntries(record, OWN_KEYS),
    ],
  };
}

function serializeCycles(state: CyclesState, graph: Graph): FragmentRecord {
  const cycles = cyclesOf(graph, !state.showTests);
  const index = cycleIndexOf(cycles, state.anchor);
  const anchorPath = graph.files[cycles[index]?.[0] ?? -1]?.path;
  const selectedPath = graph.files[state.selected ?? -1]?.path;
  return {
    ...(index > 0 && anchorPath !== undefined ? { c: [anchorPath] } : {}),
    ...(selectedPath === undefined ? {} : { sel: [selectedPath] }),
    ...(state.showTests ? { tests: ['1'] } : {}),
  };
}

function cycleFinding(state: CyclesState, graph: Graph): string {
  const cycles = cyclesOf(graph, !state.showTests);
  const first = cycles[cycleIndexOf(cycles, state.anchor)]?.[0];
  return graph.files[first ?? -1]?.path ?? '';
}

export function cyclesCodec(): FindingCodec<CyclesState> {
  return { parse: parseCycles, serialize: serializeCycles, finding: cycleFinding };
}
