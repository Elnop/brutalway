import type { BudgetWalk, FolderEntry } from '#src/features/app/AppTypes.ts';

const EMPTY: FolderEntry = { files: [], dirs: [], totalFiles: 0, totalDirs: 0 };

function growth(entry: FolderEntry | undefined): number {
  return (entry?.files.length ?? 0) + (entry?.dirs.length ?? 0) - 1;
}

function openFolder(walk: BudgetWalk, path: string, next: string[]): void {
  const entry = walk.index.dirs.get(path) ?? EMPTY;
  walk.open.add(path);
  walk.leaves += growth(entry);
  next.push(...entry.dirs);
}

function openExpanded(walk: BudgetWalk, level: string[], next: string[]): void {
  const { expanded, collapsed } = walk.overrides;
  for (const path of level.filter((it) => expanded.has(it) && !collapsed.has(it))) {
    openFolder(walk, path, next);
  }
}

type Level = { next: string[]; refused: boolean };

function openLevel(walk: BudgetWalk, level: string[], stopped: boolean): Level {
  const next: string[] = [];
  openExpanded(walk, level, next);
  const eligible = level.filter(
    (path) => !walk.overrides.expanded.has(path) && !walk.overrides.collapsed.has(path),
  );
  const total = eligible.reduce(
    (sum, path) => sum + growth(walk.index.dirs.get(path)),
    walk.leaves,
  );
  const fits = !stopped && total <= walk.budget;
  for (const path of fits ? eligible : []) {
    openFolder(walk, path, next);
  }
  return { next, refused: eligible.length > 0 && !fits };
}

export function openFolders(walk: BudgetWalk, cwd: string): BudgetWalk {
  const root = walk.index.dirs.get(cwd) ?? EMPTY;
  walk.open.add(cwd);
  walk.leaves = growth(root) + 1;
  let level = root.dirs;
  let stopped = false;
  while (level.length > 0) {
    const opened = openLevel(walk, level, stopped);
    level = opened.next;
    stopped ||= opened.refused;
  }
  return walk;
}
