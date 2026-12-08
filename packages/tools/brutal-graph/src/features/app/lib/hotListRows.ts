import type { FindingRow, HotRow } from '#src/features/app/AppTypes.ts';
import { pathParts } from '#src/features/app/lib/pathParts.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function hotListRows(graph: Graph, rows: HotRow[], count: number): FindingRow[] {
  return rows.slice(0, count).map((row, index) => {
    const label = pathParts(graph.files[row.file]?.path ?? '');
    return {
      position: String(index + 1),
      label: label.name,
      ...(label.folder === null ? {} : { note: label.folder }),
      value: String(row.value),
    };
  });
}
