import { folderIndex } from '#src/features/app/lib/folderIndex.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function knownFolders(graph: Graph): ReadonlySet<string> {
  return new Set(folderIndex(graph, false).dirs.keys());
}
