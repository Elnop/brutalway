import type { CyclesState, Parsed, ViewCodec } from '#src/features/app/AppTypes.ts';
import { cycleIndexOf } from '#src/features/app/lib/cycleIndexOf.ts';
import { cyclesOf } from '#src/features/app/lib/cyclesOf.ts';
import { entry, firstOf, ignoredWhen } from '#src/features/app/lib/fragmentValue.ts';
import { parseAnchor, parseSelected } from '#src/features/app/lib/parseCycleChoice.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const OWN_KEYS = new Set(['c', 'sel', 'tests']);

function parseTests(record: FragmentRecord): Parsed<boolean> {
  const { value, extra } = firstOf(record, 'tests');
  return {
    patch: value === '1',
    ignored: [...ignoredWhen(value !== '1', 'tests', value), ...extra],
  };
}

function strayEntries(record: FragmentRecord): string[] {
  return Object.entries(record)
    .filter(([key]) => !OWN_KEYS.has(key))
    .flatMap(([key, values]) => values.map((value) => entry(key, value)));
}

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
    ignored: [...anchor.ignored, ...selected.ignored, ...tests.ignored, ...strayEntries(record)],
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

export function cyclesCodec(): ViewCodec<CyclesState> {
  return { parse: parseCycles, serialize: serializeCycles };
}
