import type { HotChoice } from '#src/features/app/AppTypes.ts';
import { parseTests } from '#src/features/app/lib/fragmentValue.ts';
import { hotRows } from '#src/features/app/lib/hotRows.ts';
import { parseFile, parseMeasure } from '#src/features/app/lib/parseHotChoice.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function parseHotCentre(record: FragmentRecord, graph: Graph): HotChoice {
  const tests = parseTests(record);
  const measure = parseMeasure(record);
  const rows = hotRows(graph, !tests.patch, measure.patch);
  const file = parseFile(record, graph, rows);
  return {
    showTests: tests.patch,
    measure: measure.patch,
    file: file.patch,
    centre: file.patch ?? rows[0]?.file ?? null,
    ignored: [...file.ignored, ...measure.ignored, ...tests.ignored],
  };
}
