import { HOT_MAX_BOXES } from '#src/features/app/configs/AppConfig.ts';
import type { HotGroup, Neighbour, SideBox } from '#src/features/app/AppTypes.ts';
import { fileBox, filesWithRest, groupBox } from '#src/features/app/lib/hotBoxes.ts';
import { capGroups } from '#src/features/app/lib/hotCap.ts';
import { groupByFolder } from '#src/features/app/lib/hotFolderGroups.ts';
import { groupsInside, sortedFiles } from '#src/features/app/lib/hotInside.ts';
import { withExclusions } from '#src/features/app/lib/withExclusions.ts';
import { mergeDeepest } from '#src/features/app/lib/mergeDeepest.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function contentOf(graph: Graph, group: HotGroup, opened: ReadonlySet<string>): SideBox[] {
  if (group.parts.length > 0) {
    return boxesOf(graph, capGroups(group.parts, group.key), opened);
  }
  const files = sortedFiles(graph, group.files);
  if (files.length <= HOT_MAX_BOXES) {
    return files.map(fileBox);
  }
  const inside = groupsInside(graph, group.key, files);
  if (inside === null) {
    return filesWithRest(files, group.key);
  }
  const [only] = inside;
  return inside.length === 1 && only !== undefined
    ? contentOf(graph, only, opened)
    : boxesOf(graph, inside, opened);
}

function boxOf(graph: Graph, group: HotGroup, opened: ReadonlySet<string>): SideBox {
  const [only] = group.files;
  if (group.count === 1 && only !== undefined) {
    return fileBox(only);
  }
  if (group.openable && opened.has(group.key)) {
    const children = contentOf(graph, group, opened);
    return { kind: 'open', key: group.key, label: group.label, children };
  }
  return groupBox(group);
}

function boxesOf(graph: Graph, groups: HotGroup[], opened: ReadonlySet<string>): SideBox[] {
  return withExclusions(groups.map((group) => boxOf(graph, group, opened)));
}

export function arrangeSide(
  graph: Graph,
  neighbours: Neighbour[],
  opened: ReadonlySet<string>,
): SideBox[] {
  const merged = mergeDeepest(groupByFolder(graph, neighbours), 1);
  return boxesOf(graph, capGroups(merged, ''), opened);
}
