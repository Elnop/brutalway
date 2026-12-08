import { ringLabel } from '#src/features/app/lib/ringLabel.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function spansFolders(graph: Graph, files: number[]): boolean {
  const folders = files.map((file) => ringLabel(graph.files[file]?.path ?? '').folder);
  return new Set(folders).size > 1;
}
