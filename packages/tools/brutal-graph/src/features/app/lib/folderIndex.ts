import type { FolderEntry, FolderIndex } from '#src/features/app/AppTypes.ts';
import { parentOf } from '#src/features/app/lib/parentOf.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function ensureDir(dirs: Map<string, FolderEntry>, path: string): FolderEntry {
  const known = dirs.get(path);
  if (known !== undefined) {
    return known;
  }
  const entry: FolderEntry = { files: [], dirs: [], totalFiles: 0, totalDirs: 0 };
  dirs.set(path, entry);
  if (path !== '') {
    ensureDir(dirs, parentOf(path)).dirs.push(path);
  }
  return entry;
}

function fillTotals(dirs: Map<string, FolderEntry>, path: string): FolderEntry | undefined {
  const entry = dirs.get(path);
  if (entry === undefined) {
    return undefined;
  }
  entry.dirs.sort((left, right) => left.localeCompare(right));
  entry.totalFiles = entry.files.length;
  entry.totalDirs = entry.dirs.length;
  for (const child of entry.dirs) {
    const filled = fillTotals(dirs, child);
    entry.totalFiles += filled?.totalFiles ?? 0;
    entry.totalDirs += filled?.totalDirs ?? 0;
  }
  return entry;
}

export function folderIndex(graph: Graph, hideTests: boolean): FolderIndex {
  const dirs = new Map<string, FolderEntry>();
  const dirOf = graph.files.map((file) => parentOf(file.path));
  for (const [position, file] of graph.files.entries()) {
    if (!(hideTests && file.role === 'test')) {
      ensureDir(dirs, dirOf[position] ?? '').files.push(position);
    }
  }
  fillTotals(dirs, '');
  return { dirs, dirOf };
}
