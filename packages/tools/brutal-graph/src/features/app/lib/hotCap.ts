import { HOT_MAX_BOXES, HOT_OTHERS_KEY } from '#src/features/app/configs/AppConfig.ts';
import type { HotGroup } from '#src/features/app/AppTypes.ts';
import { comparePaths } from '#src/features/app/lib/pathComparator.ts';

export function othersKey(prefix: string): string {
  return prefix === '' ? HOT_OTHERS_KEY : `${prefix}/${HOT_OTHERS_KEY}`;
}

function compareGroups(left: HotGroup, right: HotGroup): number {
  if (left.count !== right.count) {
    return right.count - left.count;
  }
  return comparePaths(left.key, right.key);
}

function mergedOthers(parts: HotGroup[], prefix: string): HotGroup {
  return {
    key: othersKey(prefix),
    label: `autres (${parts.length} dossiers)`,
    count: parts.reduce((total, part) => total + part.count, 0),
    typeOnly: parts.reduce((total, part) => total + part.typeOnly, 0),
    files: [],
    parts,
    openable: true,
  };
}

export function capGroups(groups: HotGroup[], prefix: string): HotGroup[] {
  const sorted = groups.toSorted(compareGroups);
  if (sorted.length <= HOT_MAX_BOXES) {
    return sorted;
  }
  const kept = sorted.slice(0, HOT_MAX_BOXES - 1);
  return [...kept, mergedOthers(sorted.slice(HOT_MAX_BOXES - 1), prefix)];
}
