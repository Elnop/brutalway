import { HOT_PAGE } from '#src/features/app/AppConfig.ts';
import type { HotMeasure, HotRow } from '#src/features/app/AppTypes.ts';
import { hotFileValues } from '#src/features/app/lib/hotFileValues.ts';
import { compareEntries } from '#src/features/app/lib/hotRanking.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function hotRows(graph: Graph, hideTests: boolean, measure: HotMeasure): HotRow[] {
  return hotFileValues(graph, hideTests, measure)
    .flatMap((value, file) =>
      value > 0 ? [{ file, value, sortLabel: graph.files[file]?.path ?? '' }] : [],
    )
    .toSorted(compareEntries)
    .map(({ file, value }) => ({ file, value }));
}

export function pageSize(shown: number, position: number): number {
  return Math.ceil(Math.max(shown, position + 1) / HOT_PAGE) * HOT_PAGE;
}
