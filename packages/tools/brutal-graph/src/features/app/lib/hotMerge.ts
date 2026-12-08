import { HOT_MAX_BOXES } from '#src/features/app/AppConfig.ts';
import type { HotGroup } from '#src/features/app/AppTypes.ts';
import { depthOf, newGroup } from '#src/features/app/lib/hotFolderGroups.ts';

export function parentOf(key: string): string {
  const slash = key.lastIndexOf('/');
  return slash < 0 ? '' : key.slice(0, slash);
}

function isSmallerDeepest(candidate: HotGroup, best: HotGroup): boolean {
  const gap = depthOf(candidate.key) - depthOf(best.key);
  if (gap !== 0) {
    return gap > 0;
  }
  if (candidate.count !== best.count) {
    return candidate.count < best.count;
  }
  return candidate.key < best.key;
}

function nextToMerge(groups: Iterable<HotGroup>, floor: number): HotGroup | null {
  let best: HotGroup | null = null;
  for (const group of groups) {
    if (depthOf(group.key) > floor && (best === null || isSmallerDeepest(group, best))) {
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
  let child = nextToMerge(byKey.values(), floor);
  while (byKey.size > HOT_MAX_BOXES && child !== null) {
    const parentKey = parentOf(child.key);
    const parent = byKey.get(parentKey) ?? newGroup(parentKey);
    absorb(parent, child);
    byKey.delete(child.key);
    byKey.set(parentKey, parent);
    child = nextToMerge(byKey.values(), floor);
  }
  return [...byKey.values()];
}
