import type { BudgetWalk, FolderEntry, FolderIndex } from '#src/features/app/AppTypes.ts';

const EMPTY: FolderEntry = { files: [], dirs: [], totalFiles: 0, totalDirs: 0 };

function childCount(entry: FolderEntry | undefined): number {
  return (entry?.files.length ?? 0) + (entry?.dirs.length ?? 0);
}

function bySizeThenPath(index: FolderIndex): (left: string, right: string) => number {
  return (left, right) =>
    childCount(index.dirs.get(left)) - childCount(index.dirs.get(right)) ||
    left.localeCompare(right);
}

function openLevel(walk: BudgetWalk, level: string[]): string[] {
  const next: string[] = [];
  for (const path of level.toSorted(bySizeThenPath(walk.index))) {
    const entry = walk.index.dirs.get(path) ?? EMPTY;
    const grown = walk.leaves - 1 + childCount(entry);
    const wanted = walk.overrides.expanded.has(path) || grown <= walk.budget;
    if (wanted && !walk.overrides.collapsed.has(path)) {
      walk.open.add(path);
      walk.leaves = grown;
      next.push(...entry.dirs);
    }
  }
  return next;
}

export function openFolders(walk: BudgetWalk, cwd: string): BudgetWalk {
  const root = walk.index.dirs.get(cwd) ?? EMPTY;
  walk.open.add(cwd);
  walk.leaves = childCount(root);
  let level = root.dirs;
  while (level.length > 0) {
    level = openLevel(walk, level);
  }
  return walk;
}
