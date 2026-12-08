import { PREVIEW_ROWS } from '#src/features/app/configs/AppConfig.ts';
import type { PreviewBar } from '#src/features/app/AppTypes.ts';
import { folderIndex } from '#src/features/app/lib/folderIndex.ts';
import { previewBars } from '#src/features/app/lib/previewBars.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function folderPreview(graph: Graph): PreviewBar[] {
  const { dirs } = folderIndex(graph, true);
  const rows = (dirs.get('')?.dirs ?? [])
    .map((path) => ({ label: path, value: dirs.get(path)?.totalFiles ?? 0 }))
    .filter((row) => row.value > 0)
    .toSorted((left, right) => right.value - left.value || left.label.localeCompare(right.label));
  return previewBars(rows.slice(0, PREVIEW_ROWS));
}
