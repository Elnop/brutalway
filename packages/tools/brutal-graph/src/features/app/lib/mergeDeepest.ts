import { HOT_MAX_BOXES } from '#src/features/app/configs/AppConfig.ts';
import type { HotGroup } from '#src/features/app/AppTypes.ts';
import { comparePaths } from '#src/features/app/lib/pathComparator.ts';
import { depthOf, newGroup } from '#src/features/app/lib/hotFolderGroups.ts';
import { parentOf } from '#src/features/app/lib/parentOf.ts';

type Depths = Map<string, number>;

function depthIn(depths: Depths, key: string): number {
  const known = depths.get(key);
  if (known !== undefined) {
    return known;
  }
  const depth = depthOf(key);
  depths.set(key, depth);
  return depth;
}

function isSmallerDeepest(candidate: HotGroup, best: HotGroup, depths: Depths): boolean {
  const gap = depthIn(depths, candidate.key) - depthIn(depths, best.key);
  if (gap !== 0) {
    return gap > 0;
  }
  if (candidate.count !== best.count) {
    return candidate.count < best.count;
  }
  return comparePaths(candidate.key, best.key) < 0;
}

function nextToMerge(groups: Iterable<HotGroup>, floor: number, depths: Depths): HotGroup | null {
  let best: HotGroup | null = null;
  for (const group of groups) {
    const merges = depthIn(depths, group.key) > floor;
    if (merges && (best === null || isSmallerDeepest(group, best, depths))) {
      best = group;
    }
  }
  return best;
}

function absorb(parent: HotGroup, child: HotGroup): void {
  for (const file of child.files) {
    parent.files.push(file);
  }
  parent.count += child.count;
  parent.typeOnly += child.typeOnly;
}

export function mergeDeepest(groups: HotGroup[], floor: number): HotGroup[] {
  const byKey = new Map(groups.map((group) => [group.key, group] as const));
  const depths: Depths = new Map();
  let child = nextToMerge(byKey.values(), floor, depths);
  while (byKey.size > HOT_MAX_BOXES && child !== null) {
    const parentKey = parentOf(child.key);
    const parent = byKey.get(parentKey) ?? newGroup(parentKey);
    absorb(parent, child);
    byKey.delete(child.key);
    byKey.set(parentKey, parent);
    child = nextToMerge(byKey.values(), floor, depths);
  }
  return [...byKey.values()];
}
