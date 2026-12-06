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

type Level = { next: string[]; refused: boolean };

function openLevel(walk: BudgetWalk, level: string[], stopped: boolean): Level {
  const result: Level = { next: [], refused: false };
  for (const path of level.toSorted(bySizeThenPath(walk.index))) {
    const entry = walk.index.dirs.get(path) ?? EMPTY;
    const grown = walk.leaves - 1 + childCount(entry);
    const fits = !stopped && grown <= walk.budget;
    result.refused ||=
      !walk.overrides.collapsed.has(path) && !fits && !walk.overrides.expanded.has(path);
    if (!walk.overrides.collapsed.has(path) && (fits || walk.overrides.expanded.has(path))) {
      walk.open.add(path);
      walk.leaves = grown;
      result.next.push(...entry.dirs);
    }
  }
  return result;
}

export function openFolders(walk: BudgetWalk, cwd: string): BudgetWalk {
  const root = walk.index.dirs.get(cwd) ?? EMPTY;
  walk.open.add(cwd);
  walk.leaves = childCount(root);
  let level = root.dirs;
  let stopped = false;
  while (level.length > 0) {
    const opened = openLevel(walk, level, stopped);
    level = opened.next;
    stopped ||= opened.refused;
  }
  return walk;
}
