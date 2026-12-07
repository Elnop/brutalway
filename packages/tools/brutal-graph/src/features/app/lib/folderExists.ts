import { folderIndex } from '#src/features/app/lib/folderIndex.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function folderExists(graph: Graph, path: string): boolean {
  return folderIndex(graph, false).dirs.has(path);
}
