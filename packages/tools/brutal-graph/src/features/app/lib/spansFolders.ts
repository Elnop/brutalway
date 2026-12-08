import { pathParts } from '#src/features/app/lib/pathParts.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function spansFolders(graph: Graph, files: number[]): boolean {
  const folders = files.map((file) => pathParts(graph.files[file]?.path ?? '').folder);
  return new Set(folders).size > 1;
}
