import { comparePaths } from '#src/features/app/lib/pathComparator.ts';
import type { HotGroup, Neighbour } from '#src/features/app/AppTypes.ts';
import { capGroups } from '#src/features/app/lib/hotCap.ts';
import { depthOf, groupByFolder } from '#src/features/app/lib/hotFolderGroups.ts';
import { mergeDeepest } from '#src/features/app/lib/mergeDeepest.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function pathOf(graph: Graph, neighbour: Neighbour): string {
  return graph.files[neighbour.file]?.path ?? '';
}

export function sortedFiles(graph: Graph, files: Neighbour[]): Neighbour[] {
  return files.toSorted((left, right) => comparePaths(pathOf(graph, left), pathOf(graph, right)));
}

export function groupsInside(graph: Graph, key: string, files: Neighbour[]): HotGroup[] | null {
  const groups = groupByFolder(graph, files);
  for (const group of groups) {
    group.openable = group.openable && group.key !== key;
  }
  const capped = capGroups(mergeDeepest(groups, depthOf(key) + 1), key);
  return capped.length === 1 && capped[0]?.key === key ? null : capped;
}
