import type { FindingRow, HotModel } from '#src/features/app/AppTypes.ts';
import { ringLabel } from '#src/features/app/lib/ringLabel.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function hotListRows(graph: Graph, model: HotModel, count: number): FindingRow[] {
  return model.rows.slice(0, count).map((row, index) => {
    const label = ringLabel(graph.files[row.file]?.path ?? '');
    return {
      position: String(index + 1),
      label: label.name,
      ...(label.folder === null ? {} : { note: label.folder }),
      value: String(row.value),
    };
  });
}
