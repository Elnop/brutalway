import type { BudgetWalk, FolderEntry, FolderIndex } from '#src/features/app/AppTypes.ts';

const EMPTY: FolderEntry = { files: [], dirs: [], totalFiles: 0, totalDirs: 0 };

function bySizeThenPath(index: FolderIndex): (left: string, right: string) => number {
  return (left, right) =>
    (index.dirs.get(left)?.totalFiles ?? 0) - (index.dirs.get(right)?.totalFiles ?? 0) ||
    left.localeCompare(right);
}

function openLevel(walk: BudgetWalk, level: string[]): string[] {
  const next: string[] = [];
  for (const path of level.toSorted(bySizeThenPath(walk.index))) {
    const entry = walk.index.dirs.get(path) ?? EMPTY;
    const grown = walk.leaves - 1 + entry.files.length + entry.dirs.length;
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
  walk.leaves = root.files.length + root.dirs.length;
  let level = root.dirs;
  while (level.length > 0) {
    level = openLevel(walk, level);
  }
  return walk;
}
