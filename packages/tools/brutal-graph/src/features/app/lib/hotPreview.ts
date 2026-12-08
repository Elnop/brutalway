import { PREVIEW_ROWS } from '#src/features/app/configs/AppConfig.ts';
import type { PreviewBar } from '#src/features/app/AppTypes.ts';
import { hotRows } from '#src/features/app/lib/hotRows.ts';
import { previewBars } from '#src/features/app/lib/previewBars.ts';
import { shortLabels } from '#src/features/app/lib/shortLabels.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function hotPreview(graph: Graph): PreviewBar[] {
  const top = hotRows(graph, true, 'in').slice(0, PREVIEW_ROWS);
  const labels = shortLabels(top.map((row) => graph.files[row.file]?.path ?? ''));
  return previewBars(
    top.map((row, position) => ({ label: labels[position] ?? '', value: row.value })),
  );
}
