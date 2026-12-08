import type { HotMeasure, HotRow, Parsed } from '#src/features/app/AppTypes.ts';
import { firstOf, ignoredWhen } from '#src/features/app/lib/fragmentValue.ts';
import { isHotMeasure } from '#src/features/app/lib/hotMeasure.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function parseMeasure(record: FragmentRecord): Parsed<HotMeasure> {
  const { value, extra } = firstOf(record, 'measure');
  const measure = value ?? undefined;
  if (isHotMeasure(measure)) {
    return { patch: measure, ignored: extra };
  }
  return { patch: 'in', ignored: [...ignoredWhen(true, 'measure', value), ...extra] };
}

export function parseFile(
  record: FragmentRecord,
  graph: Graph,
  rows: HotRow[],
): Parsed<number | null> {
  const { value, extra } = firstOf(record, 'f');
  const file = value === null ? -1 : graph.files.findIndex((entry) => entry.path === value);
  const ranked = file !== -1 && rows.some((row) => row.file === file);
  return {
    patch: ranked ? file : null,
    ignored: [...ignoredWhen(!ranked, 'f', value), ...extra],
  };
}
